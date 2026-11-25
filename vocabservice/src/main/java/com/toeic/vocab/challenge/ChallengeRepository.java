package com.toeic.vocab.challenge;

import java.sql.Timestamp;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
class ChallengeRepository {

    record AttemptRow(long id, Instant startedAt, Instant submittedAt, Integer score, Integer correctCount) {}

    private final NamedParameterJdbcTemplate jdbc;

    ChallengeRepository(NamedParameterJdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    Optional<Long> findIdByDate(LocalDate date) {
        return jdbc
            .queryForList("select id from vocab_challenge where challenge_date = :d", Map.of("d", date), Long.class)
            .stream()
            .findFirst();
    }

    /** Empty when another request created today's challenge first (the unique date makes it wait for that commit). */
    Optional<Long> insertIfAbsent(LocalDate date, Instant now) {
        int inserted = jdbc.update(
            "insert into vocab_challenge (challenge_date, created_at) values (:d, :now) on duplicate key update id = id",
            Map.of("d", date, "now", Timestamp.from(now))
        );
        return inserted == 1 ? findIdByDate(date) : Optional.empty();
    }

    Optional<AttemptRow> findAttempt(long challengeId, String userId) {
        return jdbc
            .query(
                "select id, started_at, submitted_at, score, correct_count from vocab_attempt where challenge_id = :c and user_id = :u",
                Map.of("c", challengeId, "u", userId),
                (rs, i) ->
                    new AttemptRow(
                        rs.getLong("id"),
                        rs.getTimestamp("started_at").toInstant(),
                        rs.getTimestamp("submitted_at") == null ? null : rs.getTimestamp("submitted_at").toInstant(),
                        (Integer) rs.getObject("score"),
                        (Integer) rs.getObject("correct_count")
                    )
            )
            .stream()
            .findFirst();
    }

    void insertAttemptIfAbsent(long challengeId, String userId, Instant now) {
        jdbc.update(
            "insert into vocab_attempt (challenge_id, user_id, started_at) values (:c, :u, :now) on duplicate key update id = id",
            Map.of("c", challengeId, "u", userId, "now", Timestamp.from(now))
        );
    }

    /** Claims the single submission atomically; 0 means it was already submitted. */
    int markSubmitted(long challengeId, String userId, Instant now, int score, int correctCount, long totalTimeMs) {
        return jdbc.update(
            """
            update vocab_attempt set submitted_at = :now, score = :score, correct_count = :correct, total_time_ms = :time
            where challenge_id = :c and user_id = :u and submitted_at is null
            """,
            new MapSqlParameterSource()
                .addValue("c", challengeId)
                .addValue("u", userId)
                .addValue("now", Timestamp.from(now))
                .addValue("score", score)
                .addValue("correct", correctCount)
                .addValue("time", totalTimeMs)
        );
    }
}
