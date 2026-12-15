package com.toeic.vocab.stats;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.toeic.vocab.AbstractIT;
import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

class StatsIT extends AbstractIT {

    @Test
    void reportsLearnedAccuracyAndSevenDays() throws Exception {
        long a = wordId("invoice");
        long b = wordId("budget");
        mvc.perform(answer(a, true).with(user("s1"))).andExpect(status().isOk());
        mvc.perform(answer(b, true).with(user("s1"))).andExpect(status().isOk());
        clock.advance(Duration.ofDays(1));
        mvc.perform(answer(a, true).with(user("s1"))).andExpect(status().isOk());
        mvc.perform(answer(b, false).with(user("s1"))).andExpect(status().isOk());

        mvc.perform(get("/api/vocab/stats/me").with(user("s1")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.learnedWords").value(2))
            .andExpect(jsonPath("$.masteredWords").doesNotExist())
            .andExpect(jsonPath("$.answered").value(2))
            .andExpect(jsonPath("$.accuracy").value(50.0))
            .andExpect(jsonPath("$.last7Days.length()").value(7))
            .andExpect(jsonPath("$.last7Days[5].newWords").value(2))
            .andExpect(jsonPath("$.last7Days[5].xp").value(0))
            .andExpect(jsonPath("$.last7Days[6].reviewed").value(2))
            .andExpect(jsonPath("$.last7Days[6].correct").value(1));
    }

    private static org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder answer(long wordId, boolean known) {
        return post("/api/vocab/learn/{id}", wordId).contentType(MediaType.APPLICATION_JSON).content("{\"known\":" + known + "}");
    }
}
