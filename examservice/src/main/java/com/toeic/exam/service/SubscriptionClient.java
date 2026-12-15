package com.toeic.exam.service;

import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import java.net.http.HttpClient;
import java.time.Duration;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cloud.client.ServiceInstance;
import org.springframework.cloud.client.circuitbreaker.CircuitBreakerFactory;
import org.springframework.cloud.client.loadbalancer.LoadBalancerClient;
import org.springframework.http.HttpHeaders;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class SubscriptionClient {

    private static final Logger LOG = LoggerFactory.getLogger(SubscriptionClient.class);
    private static final String SERVICE_ID = "subscriptionservice";

    private final LoadBalancerClient loadBalancerClient;
    private final CircuitBreakerFactory<?, ?> circuitBreakerFactory;
    private final RestClient restClient;
    // "Active" is cached for a minute; "not VIP" only for seconds so a user who has just bought VIP is not kept waiting.
    private final Cache<String, Boolean> activeUsers = Caffeine.newBuilder().maximumSize(10_000).expireAfterWrite(Duration.ofMinutes(1)).build();
    private final Cache<String, Boolean> inactiveUsers = Caffeine.newBuilder().maximumSize(10_000).expireAfterWrite(Duration.ofSeconds(10)).build();

    public SubscriptionClient(LoadBalancerClient loadBalancerClient, CircuitBreakerFactory<?, ?> circuitBreakerFactory) {
        this.loadBalancerClient = loadBalancerClient;
        this.circuitBreakerFactory = circuitBreakerFactory;
        JdkClientHttpRequestFactory requestFactory = new JdkClientHttpRequestFactory(
            HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(1)).build()
        );
        requestFactory.setReadTimeout(Duration.ofSeconds(3));
        this.restClient = RestClient.builder().requestFactory(requestFactory).build();
    }

    /** Null when the status cannot be checked, so callers can tell "not VIP" from "unknown". */
    public Boolean hasActiveSubscription(String userId) {
        if (activeUsers.getIfPresent(userId) != null) {
            return true;
        }
        if (inactiveUsers.getIfPresent(userId) != null) {
            return false;
        }
        // Read before run(): the circuit breaker may execute the call on another thread without the SecurityContext.
        if (!(SecurityContextHolder.getContext().getAuthentication() instanceof JwtAuthenticationToken jwt)) {
            return null;
        }
        String bearerToken = "Bearer " + jwt.getToken().getTokenValue();
        return circuitBreakerFactory
            .create(SERVICE_ID)
            .run(
                () -> fetch(userId, bearerToken),
                error -> {
                    LOG.warn("VIP status check failed for user {}: {}", userId, error.toString());
                    return null;
                }
            );
    }

    private Boolean fetch(String userId, String bearerToken) {
        ServiceInstance instance = loadBalancerClient.choose(SERVICE_ID);
        if (instance == null) {
            throw new IllegalStateException("No available instance of " + SERVICE_ID);
        }
        // subscriptionservice only lets a user query their own status, so the caller's token is relayed.
        Boolean active = restClient
            .get()
            .uri(instance.getUri() + "/api/subscriptions/user/{userId}/active", userId)
            .header(HttpHeaders.AUTHORIZATION, bearerToken)
            .retrieve()
            .body(Boolean.class);
        if (Boolean.TRUE.equals(active)) {
            activeUsers.put(userId, Boolean.TRUE);
        } else if (Boolean.FALSE.equals(active)) {
            inactiveUsers.put(userId, Boolean.TRUE);
        }
        return active;
    }
}
