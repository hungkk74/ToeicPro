package com.toeic.vocab.common;

import java.time.Duration;
import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

@ConfigurationProperties(prefix = "vocab")
public record VocabProperties(
    @DefaultValue("20") int newWordsPerDay,
    @DefaultValue("300") int practiceXpDailyCap,
    @DefaultValue Jwt jwt,
    @DefaultValue Challenge challenge,
    @DefaultValue RateLimit rateLimit
) {
    public record Jwt(String issuerUri, String jwkSetUri, @DefaultValue({ "account", "api://default" }) List<String> audiences) {}

    /** maxDuration: start→submit longer than this is rejected as not a genuine attempt. */
    public record Challenge(@DefaultValue("10") int questionCount, @DefaultValue("10m") Duration maxDuration) {}

    public record RateLimit(@DefaultValue("120") int reviewPerMinute, @DefaultValue("10") int submitPerMinute) {}
}
