package com.toeic.vocab.learn;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.toeic.vocab.AbstractIT;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

class FlashcardFlowIT extends AbstractIT {

    @Test
    void newWordsComeFirstThenLearnedOnes() throws Exception {
        long topicId = topicId();
        List<Long> ids = jdbc.queryForList("select id from vocab_word where topic_id = ? order by id limit 2", Long.class, topicId);
        for (long id : ids) {
            mvc.perform(answer(id, true).with(user("f1"))).andExpect(status().isOk());
        }
        int total = jdbc.queryForObject("select count(*) from vocab_word where topic_id = ?", Integer.class, topicId);

        mvc.perform(get("/api/vocab/learn/cards?topicId={t}&limit=50", topicId).with(user("f1")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.cards.length()").value(total))
            .andExpect(jsonPath("$.cards[0].learned").value(false))
            .andExpect(jsonPath("$.cards[" + (total - 3) + "].learned").value(false))
            .andExpect(jsonPath("$.cards[" + (total - 2) + "].learned").value(true))
            .andExpect(jsonPath("$.cards[" + (total - 1) + "].learned").value(true))
            .andExpect(jsonPath("$.remainingToday").value(18));
    }

    @Test
    void knownLearnsOnceAndLaterAnswersOnlyMoveCounters() throws Exception {
        long wordId = wordId("deadline");
        mvc.perform(answer(wordId, true).with(user("f2")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.newlyLearned").value(true));
        mvc.perform(answer(wordId, true).with(user("f2")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.newlyLearned").value(false));
        mvc.perform(answer(wordId, false).with(user("f2"))).andExpect(jsonPath("$.newlyLearned").value(false));

        assertThat(jdbc.queryForObject("select new_words from user_daily_stat where user_id = 'f2'", Integer.class)).isEqualTo(1);
        assertThat(jdbc.queryForMap("select correct_count, wrong_count from user_word_progress where user_id = 'f2'"))
            .containsEntry("correct_count", 1)
            .containsEntry("wrong_count", 1);
        mvc.perform(get("/api/vocab/topics").with(user("f2"))).andExpect(jsonPath("$[0].learnedCount").value(1));
    }

    @Test
    void notKnownOnANewWordWritesNothing() throws Exception {
        mvc.perform(answer(wordId("budget"), false).with(user("f3")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.newlyLearned").value(false));

        assertThat(jdbc.queryForObject("select count(*) from user_word_progress where user_id = 'f3'", Integer.class)).isZero();
        assertThat(jdbc.queryForObject("select count(*) from user_daily_stat where user_id = 'f3'", Integer.class)).isZero();
    }

    @Test
    void dailyLimitBlocksNewWordsButLearnedWordsStayAvailable() throws Exception {
        List<Long> ids = jdbc.queryForList("select id from vocab_word order by id limit 21", Long.class);
        for (long id : ids.subList(0, 20)) {
            mvc.perform(answer(id, true).with(user("f4"))).andExpect(status().isOk());
        }

        mvc.perform(answer(ids.get(20), true).with(user("f4"))).andExpect(status().isConflict());
        assertThat(jdbc.queryForObject("select count(*) from user_word_progress where user_id = 'f4'", Integer.class)).isEqualTo(20);

        mvc.perform(get("/api/vocab/learn/cards?limit=5").with(user("f4")))
            .andExpect(jsonPath("$.remainingToday").value(0))
            .andExpect(jsonPath("$.cards.length()").value(5))
            .andExpect(jsonPath("$.cards[0].learned").value(true));
        mvc.perform(answer(ids.getFirst(), true).with(user("f4"))).andExpect(status().isOk());
    }

    @Test
    void rejectsBadInput() throws Exception {
        mvc.perform(post("/api/vocab/learn/{id}", wordId("budget")).contentType(MediaType.APPLICATION_JSON).content("{}").with(user("f5")))
            .andExpect(status().isBadRequest());
        mvc.perform(answer(999_999, true).with(user("f5"))).andExpect(status().isNotFound());
        mvc.perform(get("/api/vocab/learn/cards?limit=0").with(user("f5"))).andExpect(status().isBadRequest());
        mvc.perform(get("/api/vocab/learn/cards")).andExpect(status().isUnauthorized());
    }

    @Test
    void oldReviewEndpointsAreGone() throws Exception {
        mvc.perform(get("/api/vocab/review/due").with(user("f6"))).andExpect(status().isNotFound());
        mvc.perform(get("/api/vocab/learn/new").with(user("f6"))).andExpect(status().is4xxClientError());
    }

    private long topicId() {
        return jdbc.queryForObject("select id from vocab_topic where sort_order = 1", Long.class);
    }

    private static MockHttpServletRequestBuilder answer(long wordId, boolean known) {
        return post("/api/vocab/learn/{id}", wordId).contentType(MediaType.APPLICATION_JSON).content("{\"known\":" + known + "}");
    }
}
