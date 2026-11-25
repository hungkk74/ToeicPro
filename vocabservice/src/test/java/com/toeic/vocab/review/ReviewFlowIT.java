package com.toeic.vocab.review;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.toeic.vocab.AbstractIT;
import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

class ReviewFlowIT extends AbstractIT {

    @Test
    void learnThenReviewWhenDue() throws Exception {
        long wordId = wordId("deadline");

        mvc.perform(post("/api/vocab/learn/{id}", wordId).with(user("u1")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.box").value(1))
            .andExpect(jsonPath("$.xpGained").value(2));

        mvc.perform(post("/api/vocab/learn/{id}", wordId).with(user("u1"))).andExpect(status().isConflict());

        mvc.perform(get("/api/vocab/review/due").with(user("u1"))).andExpect(jsonPath("$.length()").value(0));

        clock.advance(Duration.ofDays(1));
        mvc.perform(get("/api/vocab/review/due").with(user("u1")))
            .andExpect(jsonPath("$.length()").value(1))
            .andExpect(jsonPath("$[0].word.word").value("deadline"));

        mvc.perform(review(wordId, "GOOD").with(user("u1")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.box").value(2))
            .andExpect(jsonPath("$.xpGained").value(1));

        mvc.perform(get("/api/vocab/review/due").with(user("u1"))).andExpect(jsonPath("$.length()").value(0));
        mvc.perform(get("/api/vocab/topics").with(user("u1"))).andExpect(jsonPath("$[0].learnedCount").value(1));
    }

    @Test
    void reviewingAnUnlearnedWordIs404AndBadRatingIs400() throws Exception {
        mvc.perform(review(wordId("budget"), "GOOD").with(user("u2"))).andExpect(status().isNotFound());
        mvc.perform(review(wordId("budget"), "EASY").with(user("u2"))).andExpect(status().isBadRequest());
    }

    @Test
    void requiresJwt() throws Exception {
        mvc.perform(get("/api/vocab/topics")).andExpect(status().isUnauthorized());
    }

    private static org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder review(long wordId, String rating) {
        return post("/api/vocab/review")
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"wordId\":" + wordId + ",\"rating\":\"" + rating + "\"}");
    }
}
