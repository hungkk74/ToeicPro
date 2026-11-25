package com.toeic.vocab;

import java.time.Instant;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.testcontainers.mysql.MySQLContainer;

@TestConfiguration(proxyBeanMethods = false)
public class TestcontainersConfig {

    /** 2026-01-05 03:00 Asia/Ho_Chi_Minh, a Monday. */
    public static final Instant START = Instant.parse("2026-01-04T20:00:00Z");

    @Bean
    @ServiceConnection
    MySQLContainer mysql() {
        return new MySQLContainer("mysql:8.4");
    }

    @Bean
    @Primary
    MutableClock testClock() {
        return new MutableClock(START);
    }
}
