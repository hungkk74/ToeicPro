package com.toeic.vocab.leaderboard;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import com.toeic.vocab.AbstractIT;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

/** The leaderboard ranks the daily challenge only: studying earns no XP. */
class XpLeaderboardIT extends AbstractIT {

    @Test
    void studyingEarnsNoXp() throws Exception {
        List<Long> ids = jdbc.queryForList("select id from vocab_word order by id limit 3", Long.class);
        for (long id : ids) {
            mvc.perform(post("/api/vocab/learn/{id}", id).contentType(MediaType.APPLICATION_JSON).content("{\"known\":true}").with(user("study")))
                .andExpect(status().isOk());
        }
        mvc.perform(get("/api/vocab/xp/me").with(user("study")))
            .andExpect(jsonPath("$.today").value(0))
            .andExpect(jsonPath("$.total").value(0))
            .andExpect(jsonPath("$.week").value(0));
        mvc.perform(get("/api/vocab/leaderboard?scope=week").with(user("study"))).andExpect(jsonPath("$.entries.length()").value(0));
    }

    @Test
    void leaderboardRanksChallengeScoresAndReportsMyRank() throws Exception {
        long fast = finishChallenge("top", 1000);
        long slow = finishChallenge("second", 9000);

        mvc.perform(get("/api/vocab/leaderboard?scope=week").with(user("second")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.entries[0].displayName").value("Tester top"))
            .andExpect(jsonPath("$.entries[0].points").value(fast / 10))
            .andExpect(jsonPath("$.entries[1].rank").value(2))
            .andExpect(jsonPath("$.me.rank").value(2))
            .andExpect(jsonPath("$.me.points").value(slow / 10));
        mvc.perform(get("/api/vocab/leaderboard?scope=all&limit=1").with(user("nobody")))
            .andExpect(jsonPath("$.entries.length()").value(1))
            .andExpect(jsonPath("$.me.rank").doesNotExist())
            .andExpect(jsonPath("$.me.points").value(0));
        mvc.perform(get("/api/vocab/leaderboard?scope=month").with(user("second"))).andExpect(status().isBadRequest());
    }

    /** Plays today's challenge with every answer correct at timeMs each; returns the score. */
    private long finishChallenge(String sub, long timeMs) throws Exception {
        String today = mvc.perform(get("/api/vocab/challenges/today").with(user(sub))).andReturn().getResponse().getContentAsString();
        long id = ((Number) JsonPath.read(today, "$.challengeId")).longValue();
        mvc.perform(post("/api/vocab/challenges/{id}/start", id).with(user(sub))).andExpect(status().isOk());
        clock.advance(Duration.ofSeconds(100));
        List<Map<String, Object>> rows = jdbc.queryForList("select id, correct_index from vocab_challenge_question where challenge_id = ?", id);
        String answers = rows
            .stream()
            .map(r -> "{\"questionId\":" + r.get("id") + ",\"selectedIndex\":" + r.get("correct_index") + ",\"timeMs\":" + timeMs + "}")
            .collect(Collectors.joining(",", "{\"answers\":[", "]}"));
        MockHttpServletRequestBuilder submit = post("/api/vocab/challenges/{id}/submit", id).contentType(MediaType.APPLICATION_JSON).content(answers);
        String result = mvc.perform(submit.with(user(sub))).andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        return ((Number) JsonPath.read(result, "$.score")).longValue();
    }
}
