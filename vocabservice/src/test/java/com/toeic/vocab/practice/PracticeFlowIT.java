package com.toeic.vocab.practice;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import com.toeic.vocab.AbstractIT;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

class PracticeFlowIT extends AbstractIT {

    @Test
    void startHidesAnswersAndSubmitGradesOnce() throws Exception {
        long topicId = jdbc.queryForObject("select id from vocab_topic where sort_order = 1", Long.class);
        String body = mvc
            .perform(start("{\"topicId\":" + topicId + ",\"mode\":\"MEANING\",\"size\":10}").with(user("p1")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.questions.length()").value(10))
            .andExpect(jsonPath("$.questions[0].options.length()").value(4))
            .andExpect(jsonPath("$.questions[0].correctIndex").doesNotExist())
            .andReturn()
            .getResponse()
            .getContentAsString();
        long sessionId = ((Number) JsonPath.read(body, "$.sessionId")).longValue();

        String answers = correctAnswers(sessionId);
        mvc.perform(submit(sessionId, answers).with(user("intruder"))).andExpect(status().isNotFound());
        mvc.perform(submit(sessionId, answers).with(user("p1")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.correct").value(10))
            .andExpect(jsonPath("$.xpGained").doesNotExist())
            .andExpect(jsonPath("$.results[0].correctIndex").exists());
        mvc.perform(submit(sessionId, answers).with(user("p1"))).andExpect(status().isConflict());
    }

    @Test
    void fillBlankHidesTheWordAndSizeIsValidated() throws Exception {
        mvc.perform(start("{\"mode\":\"FILL_BLANK\",\"size\":10}").with(user("p2")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.questions[0].prompt").value(org.hamcrest.Matchers.containsString("_____")));
        mvc.perform(start("{\"mode\":\"MEANING\",\"size\":15}").with(user("p2"))).andExpect(status().isBadRequest());
    }

    private String correctAnswers(long sessionId) {
        List<Map<String, Object>> rows = jdbc.queryForList("select id, correct_index from practice_question where session_id = ?", sessionId);
        assertThat(rows).isNotEmpty();
        return rows
            .stream()
            .map(r -> "{\"questionId\":" + r.get("id") + ",\"selectedIndex\":" + r.get("correct_index") + "}")
            .collect(Collectors.joining(",", "{\"answers\":[", "]}"));
    }

    private static org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder start(String json) {
        return post("/api/vocab/practice/start").contentType(MediaType.APPLICATION_JSON).content(json);
    }

    private static org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder submit(long sessionId, String json) {
        return post("/api/vocab/practice/{id}/submit", sessionId).contentType(MediaType.APPLICATION_JSON).content(json);
    }
}
