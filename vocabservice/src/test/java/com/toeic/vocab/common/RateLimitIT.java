package com.toeic.vocab.common;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.toeic.vocab.AbstractIT;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

class RateLimitIT extends AbstractIT {

    @Test
    void eleventhSubmitInAMinuteIsRejectedPerUser() throws Exception {
        String body = "{\"answers\":[{\"questionId\":1,\"selectedIndex\":0}]}";
        for (int i = 0; i < 10; i++) {
            mvc.perform(post("/api/vocab/practice/999999/submit").contentType(MediaType.APPLICATION_JSON).content(body).with(user("rl")))
                .andExpect(status().isBadRequest());
        }
        mvc.perform(post("/api/vocab/practice/999999/submit").contentType(MediaType.APPLICATION_JSON).content(body).with(user("rl")))
            .andExpect(status().isTooManyRequests());
        mvc.perform(post("/api/vocab/practice/999999/submit").contentType(MediaType.APPLICATION_JSON).content(body).with(user("other")))
            .andExpect(status().isBadRequest());
    }
}
