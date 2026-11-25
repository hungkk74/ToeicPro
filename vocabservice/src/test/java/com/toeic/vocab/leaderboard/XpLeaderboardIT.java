package com.toeic.vocab.leaderboard;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.toeic.vocab.AbstractIT;
import java.util.List;
import org.junit.jupiter.api.Test;

/** Test profile caps study XP at 25/day. */
class XpLeaderboardIT extends AbstractIT {

    @Test
    void studyXpStopsAtTheDailyCapButProgressContinues() throws Exception {
        List<Long> ids = jdbc.queryForList("select id from vocab_word order by id limit 14", Long.class);
        for (long id : ids) {
            mvc.perform(post("/api/vocab/learn/{id}", id).with(user("cap"))).andExpect(status().isOk());
        }
        mvc.perform(get("/api/vocab/xp/me").with(user("cap")))
            .andExpect(jsonPath("$.today").value(25))
            .andExpect(jsonPath("$.total").value(25))
            .andExpect(jsonPath("$.week").value(25));
        mvc.perform(get("/api/vocab/topics").with(user("cap"))).andExpect(jsonPath("$[0].learnedCount").value(10));
    }

    @Test
    void leaderboardRanksUsersAndReportsMyRank() throws Exception {
        List<Long> ids = jdbc.queryForList("select id from vocab_word order by id limit 3", Long.class);
        for (long id : ids) {
            mvc.perform(post("/api/vocab/learn/{id}", id).with(user("top")));
        }
        mvc.perform(post("/api/vocab/learn/{id}", ids.getFirst()).with(user("second")));

        mvc.perform(get("/api/vocab/leaderboard?scope=week").with(user("second")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.entries[0].displayName").value("Tester top"))
            .andExpect(jsonPath("$.entries[0].points").value(6))
            .andExpect(jsonPath("$.entries[1].rank").value(2))
            .andExpect(jsonPath("$.me.rank").value(2))
            .andExpect(jsonPath("$.me.points").value(2));

        mvc.perform(get("/api/vocab/leaderboard?scope=all&limit=1").with(user("nobody")))
            .andExpect(jsonPath("$.entries.length()").value(1))
            .andExpect(jsonPath("$.me.rank").doesNotExist())
            .andExpect(jsonPath("$.me.points").value(0));

        mvc.perform(get("/api/vocab/leaderboard?scope=month").with(user("second"))).andExpect(status().isBadRequest());
    }
}
