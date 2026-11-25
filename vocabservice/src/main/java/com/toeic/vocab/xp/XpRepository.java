package com.toeic.vocab.xp;

import java.time.Instant;
import java.time.LocalDate;
import java.sql.Timestamp;
import java.util.Map;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

/** Atomic upserts only (INSERT ... ON DUPLICATE KEY UPDATE), never read-then-write. */
@Repository
public class XpRepository {

    public record XpSummary(long total, long today, long week) {}

    private final NamedParameterJdbcTemplate jdbc;

    XpRepository(NamedParameterJdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    /** Returns false when the (user, source, ref, day) event already exists. */
    public boolean insertEvent(String userId, XpSource source, String refId, LocalDate day, int xp, Instant now) {
        return jdbc.update(
            """
            insert into xp_event (user_id, source, ref_id, event_date, xp, created_at)
            values (:u, :s, :r, :d, :xp, :now)
            on duplicate key update user_id = user_id
            """,
            new MapSqlParameterSource()
                .addValue("u", userId)
                .addValue("s", source.name())
                .addValue("r", refId)
                .addValue("d", day)
                .addValue("xp", xp)
                .addValue("now", Timestamp.from(now))
        ) == 1;
    }

    public void addTotal(String userId, String displayName, int xp) {
        jdbc.update(
            """
            insert into user_xp (user_id, display_name, total_xp) values (:u, :n, :xp) as n
            on duplicate key update total_xp = user_xp.total_xp + n.total_xp, display_name = n.display_name
            """,
            Map.of("u", userId, "n", displayName, "xp", xp)
        );
    }

    public void addWeekly(LocalDate weekStart, String userId, String displayName, int xp) {
        jdbc.update(
            """
            insert into leaderboard_weekly (week_start, user_id, display_name, points) values (:w, :u, :n, :xp) as n
            on duplicate key update points = leaderboard_weekly.points + n.points, display_name = n.display_name
            """,
            Map.of("w", weekStart, "u", userId, "n", displayName, "xp", xp)
        );
    }

    public XpSummary summary(String userId, LocalDate today, LocalDate weekStart) {
        return jdbc.queryForObject(
            """
            select coalesce((select total_xp from user_xp where user_id = :u), 0) as total,
                   coalesce((select sum(xp) from xp_event where user_id = :u and event_date = :today), 0) as today,
                   coalesce((select points from leaderboard_weekly where user_id = :u and week_start = :week), 0) as week
            """,
            Map.of("u", userId, "today", today, "week", weekStart),
            (rs, i) -> new XpSummary(rs.getLong("total"), rs.getLong("today"), rs.getLong("week"))
        );
    }
}
