package com.toeic.vocab.xp;

import com.toeic.vocab.common.CurrentUser;
import com.toeic.vocab.common.VnTime;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * Awards XP. Each ref (the challenge) earns XP at most once per day per source, and xp_event, user_xp and
 * leaderboard_weekly change in the caller's transaction.
 */
@Service
public class XpService {

    private final XpRepository xpRepository;
    private final Clock clock;

    public XpService(XpRepository xpRepository, Clock clock) {
        this.xpRepository = xpRepository;
        this.clock = clock;
    }

    /** Returns the XP granted; a duplicate ref earns 0. */
    @Transactional(propagation = Propagation.MANDATORY)
    public int award(CurrentUser user, XpSource source, String refId, int xp) {
        if (xp <= 0) {
            return 0;
        }
        LocalDate today = VnTime.today(clock);
        Instant now = clock.instant();
        if (!xpRepository.insertEvent(user.id(), source, refId, today, xp, now)) {
            return 0;
        }
        xpRepository.addTotal(user.id(), user.displayName(), xp);
        xpRepository.addWeekly(VnTime.weekStart(today), user.id(), user.displayName(), xp);
        return xp;
    }
}
