package com.toeic.vocab.challenge;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import com.toeic.vocab.AbstractIT;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.stream.Collectors;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

class ChallengeFlowIT extends AbstractIT {

    @Test
    void startSubmitAndRejectSecondSubmission() throws Exception {
        long id = todayId("c1");
        mvc.perform(post("/api/vocab/challenges/{id}/start", id).with(user("c1")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.questions.length()").value(10))
            .andExpect(jsonPath("$.questions[0].correctIndex").doesNotExist());

        clock.advance(Duration.ofSeconds(30));
        String body = mvc
            .perform(submit(id, answers(id, 1000)).with(user("c1")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.correct").value(10))
            .andExpect(jsonPath("$.results[0].correctIndex").exists())
            .andReturn()
            .getResponse()
            .getContentAsString();
        int score = JsonPath.read(body, "$.score");
        assertThat(score).isPositive();
        assertThat((int) JsonPath.read(body, "$.xpGained")).isEqualTo(score / 10);

        mvc.perform(submit(id, answers(id, 1000)).with(user("c1"))).andExpect(status().isConflict());
        mvc.perform(get("/api/vocab/challenges/today").with(user("c1"))).andExpect(jsonPath("$.status").value("SUBMITTED"));
    }

    @Test
    void concurrentSubmissionsYieldExactlyOneSuccess() throws Exception {
        long id = todayId("c2");
        mvc.perform(post("/api/vocab/challenges/{id}/start", id).with(user("c2"))).andExpect(status().isOk());
        clock.advance(Duration.ofSeconds(30));
        String answers = answers(id, 1000);

        Callable<Integer> attempt = () -> mvc.perform(submit(id, answers).with(user("c2"))).andReturn().getResponse().getStatus();
        try (ExecutorService pool = Executors.newFixedThreadPool(2)) {
            List<Integer> statuses = pool.invokeAll(List.of(attempt, attempt)).stream().map(f -> {
                try {
                    return f.get();
                } catch (Exception e) {
                    throw new IllegalStateException(e);
                }
            }).sorted().toList();
            assertThat(statuses).containsExactly(200, 409);
        }
        assertThat(jdbc.queryForObject("select count(*) from xp_event where user_id = 'c2'", Integer.class)).isEqualTo(1);
    }

    @Test
    void rejectsImpossibleTimingAndSubmitWithoutStart() throws Exception {
        long id = todayId("c3");
        mvc.perform(submit(id, answers(id, 1000)).with(user("c3"))).andExpect(status().isBadRequest());

        mvc.perform(post("/api/vocab/challenges/{id}/start", id).with(user("c3"))).andExpect(status().isOk());
        clock.advance(Duration.ofSeconds(3));
        // Claims 10 x 1s while only 3s passed.
        mvc.perform(submit(id, answers(id, 1000)).with(user("c3"))).andExpect(status().isBadRequest());

        clock.advance(Duration.ofMinutes(11));
        mvc.perform(submit(id, answers(id, 1000)).with(user("c3"))).andExpect(status().isBadRequest());
    }

    @Test
    void allQuestionsTimedOutCanStillBeSubmitted() throws Exception {
        long id = todayId("c4");
        mvc.perform(post("/api/vocab/challenges/{id}/start", id).with(user("c4"))).andExpect(status().isOk());
        clock.advance(Duration.ofSeconds(100));
        mvc.perform(submit(id, "{\"answers\":[]}").with(user("c4")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.score").value(0))
            .andExpect(jsonPath("$.correct").value(0));
    }

    private long todayId(String sub) throws Exception {
        String body = mvc
            .perform(get("/api/vocab/challenges/today").with(user(sub)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("NOT_STARTED"))
            .andReturn()
            .getResponse()
            .getContentAsString();
        return ((Number) JsonPath.read(body, "$.challengeId")).longValue();
    }

    private String answers(long challengeId, long timeMs) {
        List<Map<String, Object>> rows = jdbc.queryForList(
            "select id, correct_index from vocab_challenge_question where challenge_id = ?",
            challengeId
        );
        return rows
            .stream()
            .map(r -> "{\"questionId\":" + r.get("id") + ",\"selectedIndex\":" + r.get("correct_index") + ",\"timeMs\":" + timeMs + "}")
            .collect(Collectors.joining(",", "{\"answers\":[", "]}"));
    }

    private static org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder submit(long id, String json) {
        return post("/api/vocab/challenges/{id}/submit", id).contentType(MediaType.APPLICATION_JSON).content(json);
    }
}
