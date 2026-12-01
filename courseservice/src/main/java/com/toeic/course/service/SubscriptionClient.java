package com.toeic.course.service;

import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import java.net.http.HttpClient;
import java.time.Duration;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cloud.client.circuitbreaker.CircuitBreakerFactory;
import org.springframework.cloud.client.loadbalancer.LoadBalanced;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

/**
 * Checks VIP status in subscriptionservice. Fails closed with 503 when the check cannot be made,
 * so an outage never grants access and never tells a paying user they are not VIP.
 */
@Component
public class SubscriptionClient {

    private static final Logger LOG = LoggerFactory.getLogger(SubscriptionClient.class);
    private static final String SERVICE_ID = "subscriptionservice";

    private final CircuitBreakerFactory<?, ?> circuitBreakerFactory;
    private final RestClient restClient;
    // Only "active" is cached: a user who has just bought VIP must not wait for a cached "inactive" to expire.
    private final Cache<String, Boolean> activeUsers = Caffeine.newBuilder().maximumSize(10_000).expireAfterWrite(Duration.ofMinutes(1)).build();

    public SubscriptionClient(@LoadBalanced RestClient.Builder restClientBuilder, CircuitBreakerFactory<?, ?> circuitBreakerFactory) {
        this.circuitBreakerFactory = circuitBreakerFactory;
        JdkClientHttpRequestFactory requestFactory = new JdkClientHttpRequestFactory(
            HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(1)).build()
        );
        requestFactory.setReadTimeout(Duration.ofSeconds(3));
        this.restClient = restClientBuilder.clone().requestFactory(requestFactory).baseUrl("http://" + SERVICE_ID).build();
    }

    public boolean hasActiveSubscription(String userId) {
        if (activeUsers.getIfPresent(userId) != null) {
            return true;
        }
        // Read before run(): the circuit breaker may execute the call on another thread without the SecurityContext.
        String bearerToken = currentBearerToken();
        return circuitBreakerFactory
            .create(SERVICE_ID)
            .run(
                () -> {
                    boolean active = Boolean.TRUE.equals(fetchActiveStatus(userId, bearerToken));
                    if (active) {
                        activeUsers.put(userId, Boolean.TRUE);
                    }
                    return active;
                },
                error -> {
                    LOG.warn("VIP status check failed for user {}: {}", userId, error.toString());
                    throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Không kiểm tra được gói VIP, vui lòng thử lại sau");
                }
            );
    }

    private Boolean fetchActiveStatus(String userId, String bearerToken) {
        // subscriptionservice only lets a user query their own status, so the caller's token is relayed.
        return restClient
            .get()
            .uri("/api/subscriptions/user/{userId}/active", userId)
            .header(HttpHeaders.AUTHORIZATION, bearerToken)
            .retrieve()
            .body(Boolean.class);
    }

    private static String currentBearerToken() {
        if (SecurityContextHolder.getContext().getAuthentication() instanceof JwtAuthenticationToken jwt) {
            return "Bearer " + jwt.getToken().getTokenValue();
        }
        throw new AccessDeniedException("Yêu cầu đăng nhập");
    }
}
