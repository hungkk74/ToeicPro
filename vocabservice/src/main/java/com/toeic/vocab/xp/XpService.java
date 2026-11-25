package com.toeic.vocab.xp;

import com.toeic.vocab.common.CurrentUser;
import com.toeic.vocab.common.VnTime;
import com.toeic.vocab.common.VocabProperties;
import com.toeic.vocab.stats.DailyStatRepository;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * Awards XP. Each ref (word or challenge) earns XP at most once per day per source, capped sources share a
 * daily allowance, and xp_event, user_xp and leaderboard_weekly change in the caller's transaction.
 */
@Service
public class XpService {

    public static final int LEARN_XP = 2;
    public static final int REVIEW_GOOD_XP = 1;
    public static final int PRACTICE_CORRECT_XP = 2;

    private final XpRepository xpRepository;
    private final DailyStatRepository dailyStatRepository;
    private final VocabProperties properties;
    private final Clock clock;

    public XpService(XpRepository xpRepository, DailyStatRepository dailyStatRepository, VocabProperties properties, Clock clock) {
        this.xpRepository = xpRepository;
        this.dailyStatRepository = dailyStatRepository;
        this.properties = properties;
        this.clock = clock;
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public int award(CurrentUser user, XpSource source, String refId, int xp) {
        return award(user, source, List.of(refId), xp);
    }

    /** Returns the XP actually granted; over-cap or duplicate refs are recorded with 0 XP. */
    @Transactional(propagation = Propagation.MANDATORY)
    public int award(CurrentUser user, XpSource source, List<String> refIds, int xpEach) {
        if (refIds.isEmpty() || xpEach <= 0) {
            return 0;
        }
        LocalDate today = VnTime.today(clock);
        Instant now = clock.instant();
        int remaining = source.capped() && !user.admin()
            ? Math.max(0, properties.practiceXpDailyCap() - dailyStatRepository.lockPracticeXp(user.id(), today))
            : Integer.MAX_VALUE;

        int granted = 0;
        for (String refId : refIds) {
            int xp = Math.min(xpEach, remaining);
            if (xpRepository.insertEvent(user.id(), source, refId, today, xp, now)) {
                granted += xp;
                remaining -= xp;
            }
        }
        if (granted == 0) {
            return 0;
        }
        if (source.capped()) {
            dailyStatRepository.addPracticeXp(user.id(), today, granted);
        }
        xpRepository.addTotal(user.id(), user.displayName(), granted);
        xpRepository.addWeekly(VnTime.weekStart(today), user.id(), user.displayName(), granted);
        return granted;
    }
}
