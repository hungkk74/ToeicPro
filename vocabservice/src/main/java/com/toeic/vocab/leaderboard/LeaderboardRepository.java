package com.toeic.vocab.leaderboard;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
class LeaderboardRepository {

    record Entry(int rank, String displayName, long points) {}

    record MyRank(Integer rank, long points) {}

    private final NamedParameterJdbcTemplate jdbc;

    LeaderboardRepository(NamedParameterJdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    List<Entry> topWeek(LocalDate weekStart, int limit) {
        return jdbc.query(
            """
            select rank() over (order by points desc) as rnk, display_name, points
            from leaderboard_weekly where week_start = :w and points > 0
            order by points desc, user_id limit :limit
            """,
            Map.of("w", weekStart, "limit", limit),
            (rs, i) -> new Entry(rs.getInt("rnk"), rs.getString("display_name"), rs.getLong("points"))
        );
    }

    List<Entry> topAll(int limit) {
        return jdbc.query(
            """
            select rank() over (order by total_xp desc) as rnk, coalesce(display_name, 'User') as display_name, total_xp
            from user_xp where total_xp > 0
            order by total_xp desc, user_id limit :limit
            """,
            Map.of("limit", limit),
            (rs, i) -> new Entry(rs.getInt("rnk"), rs.getString("display_name"), rs.getLong("total_xp"))
        );
    }

    /** Rank = 1 + users strictly ahead; uses idx_leaderboard_weekly_points. */
    MyRank myWeek(LocalDate weekStart, String userId) {
        return jdbc.queryForObject(
            """
            select me.points,
                   (select count(*) from leaderboard_weekly o where o.week_start = :w and o.points > me.points) + 1 as rnk
            from (select coalesce((select points from leaderboard_weekly where week_start = :w and user_id = :u), 0) as points) me
            """,
            Map.of("w", weekStart, "u", userId),
            (rs, i) -> rank(rs.getLong("points"), rs.getInt("rnk"))
        );
    }

    MyRank myAll(String userId) {
        return jdbc.queryForObject(
            """
            select me.total_xp,
                   (select count(*) from user_xp o where o.total_xp > me.total_xp) + 1 as rnk
            from (select coalesce((select total_xp from user_xp where user_id = :u), 0) as total_xp) me
            """,
            Map.of("u", userId),
            (rs, i) -> rank(rs.getLong("total_xp"), rs.getInt("rnk"))
        );
    }

    /** No points yet means no rank. */
    private static MyRank rank(long points, int rank) {
        return new MyRank(points > 0 ? rank : null, points);
    }
}
