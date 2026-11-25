package com.toeic.vocab.stats;

import com.toeic.vocab.common.VnTime;
import java.time.Clock;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class StatsService {

    private static final int DAYS = 7;

    record Day(LocalDate date, int newWords, int reviewed, int correct, long xp) {}

    /** accuracy covers every graded answer: flashcard reviews, practice and challenges. */
    record MyStats(long masteredWords, long learnedWords, long answered, long correct, Double accuracy, List<Day> last7Days) {}

    private final NamedParameterJdbcTemplate jdbc;
    private final DailyStatRepository dailyStatRepository;
    private final Clock clock;

    StatsService(NamedParameterJdbcTemplate jdbc, DailyStatRepository dailyStatRepository, Clock clock) {
        this.jdbc = jdbc;
        this.dailyStatRepository = dailyStatRepository;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    MyStats me(String userId) {
        Map<String, Object> u = Map.of("u", userId);
        long[] words = jdbc.queryForObject(
            "select coalesce(sum(case when box >= 4 then 1 else 0 end), 0), count(*) from user_word_progress where user_id = :u",
            u,
            (rs, i) -> new long[] { rs.getLong(1), rs.getLong(2) }
        );
        long[] answers = jdbc.queryForObject(
            "select coalesce(sum(reviewed), 0), coalesce(sum(correct), 0) from user_daily_stat where user_id = :u",
            u,
            (rs, i) -> new long[] { rs.getLong(1), rs.getLong(2) }
        );
        Double accuracy = answers[0] == 0 ? null : Math.round(1000.0 * answers[1] / answers[0]) / 10.0;
        return new MyStats(words[0], words[1], answers[0], answers[1], accuracy, last7Days(userId));
    }

    private List<Day> last7Days(String userId) {
        LocalDate to = VnTime.today(clock);
        LocalDate from = to.minusDays(DAYS - 1);
        Map<LocalDate, DailyStatRepository.DailyStat> stats = new HashMap<>();
        dailyStatRepository.between(userId, from, to).forEach(s -> stats.put(s.date(), s));
        Map<LocalDate, Long> xp = new HashMap<>();
        jdbc.query(
            "select event_date, sum(xp) as xp from xp_event where user_id = :u and event_date between :from and :to group by event_date",
            Map.of("u", userId, "from", from, "to", to),
            rs -> {
                xp.put(rs.getObject("event_date", LocalDate.class), rs.getLong("xp"));
            }
        );
        List<Day> days = new ArrayList<>(DAYS);
        for (LocalDate d = from; !d.isAfter(to); d = d.plusDays(1)) {
            DailyStatRepository.DailyStat s = stats.get(d);
            days.add(
                s == null
                    ? new Day(d, 0, 0, 0, xp.getOrDefault(d, 0L))
                    : new Day(d, s.newWords(), s.reviewed(), s.correct(), xp.getOrDefault(d, 0L))
            );
        }
        return days;
    }
}
