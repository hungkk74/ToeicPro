package com.toeic.vocab;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class ApplicationContextIT extends AbstractIT {

    @Test
    void migrationsApplyAndSeedLoads() {
        assertThat(jdbc.queryForObject("select count(*) from vocab_topic", Integer.class)).isEqualTo(14);
        assertThat(jdbc.queryForObject("select count(*) from vocab_word", Integer.class)).isEqualTo(456);
    }
}
