package com.toeic.vocab.stats;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

/** All writes are single atomic statements; callers provide the transaction. */
@Repository
public class DailyStatRepository {

    public record DailyStat(LocalDate date, int newWords, int reviewed, int correct, int practiceXp) {}

    private final NamedParameterJdbcTemplate jdbc;

    DailyStatRepository(NamedParameterJdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public int newWordsOn(String userId, LocalDate date) {
        List<Integer> rows = jdbc.queryForList(
            "select new_words from user_daily_stat where user_id = :u and stat_date = :d",
            Map.of("u", userId, "d", date),
            Integer.class
        );
        return rows.isEmpty() ? 0 : rows.getFirst();
    }

    /** Counts a new word only while today is below the limit; returns false when the limit is reached. */
    public boolean tryCountNewWord(String userId, LocalDate date, int limit) {
        ensureRow(userId, date);
        return jdbc.update(
            "update user_daily_stat set new_words = new_words + 1 where user_id = :u and stat_date = :d and new_words < :limit",
            Map.of("u", userId, "d", date, "limit", limit)
        ) == 1;
    }

    public void addAnswers(String userId, LocalDate date, int reviewed, int correct) {
        // VALUES(col) rather than the MySQL 8.0.19 row alias ("... AS n"): TiDB rejects the alias syntax.
        jdbc.update(
            """
            insert into user_daily_stat (user_id, stat_date, reviewed, correct) values (:u, :d, :r, :c)
            on duplicate key update reviewed = reviewed + values(reviewed), correct = correct + values(correct)
            """,
            Map.of("u", userId, "d", date, "r", reviewed, "c", correct)
        );
    }

    /** Locks the day row so concurrent requests cannot both spend the same remaining XP allowance. */
    public int lockPracticeXp(String userId, LocalDate date) {
        ensureRow(userId, date);
        return jdbc.queryForObject(
            "select practice_xp from user_daily_stat where user_id = :u and stat_date = :d for update",
            Map.of("u", userId, "d", date),
            Integer.class
        );
    }

    public void addPracticeXp(String userId, LocalDate date, int xp) {
        jdbc.update(
            "update user_daily_stat set practice_xp = practice_xp + :xp where user_id = :u and stat_date = :d",
            Map.of("u", userId, "d", date, "xp", xp)
        );
    }

    public List<DailyStat> between(String userId, LocalDate from, LocalDate to) {
        return jdbc.query(
            """
            select stat_date, new_words, reviewed, correct, practice_xp from user_daily_stat
            where user_id = :u and stat_date between :from and :to order by stat_date
            """,
            Map.of("u", userId, "from", from, "to", to),
            (rs, i) ->
                new DailyStat(
                    rs.getObject("stat_date", LocalDate.class),
                    rs.getInt("new_words"),
                    rs.getInt("reviewed"),
                    rs.getInt("correct"),
                    rs.getInt("practice_xp")
                )
        );
    }

    private void ensureRow(String userId, LocalDate date) {
        jdbc.update(
            "insert into user_daily_stat (user_id, stat_date) values (:u, :d) on duplicate key update user_id = user_id",
            Map.of("u", userId, "d", date)
        );
    }
}
