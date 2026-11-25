package com.toeic.vocab;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;

import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Import(TestcontainersConfig.class)
public abstract class AbstractIT {

    @Autowired
    protected MockMvc mvc;

    @Autowired
    protected JdbcTemplate jdbc;

    @Autowired
    protected MutableClock clock;

    /** Wipes per-user data in the throwaway Testcontainers database; the catalog and the cached daily challenge stay. */
    @BeforeEach
    void resetUserData() {
        clock.set(TestcontainersConfig.START);
        for (String table : new String[] {
            "practice_question", "practice_session", "vocab_attempt",
            "user_word_progress", "user_saved_word", "user_daily_stat", "xp_event", "user_xp", "leaderboard_weekly",
        }) {
            jdbc.update("delete from " + table);
        }
    }

    protected static RequestPostProcessor user(String sub) {
        return jwt().jwt(j -> j.subject(sub).claim("name", "Tester " + sub));
    }

    protected long wordId(String word) {
        return jdbc.queryForObject("select id from vocab_word where word = ?", Long.class, word);
    }
}
