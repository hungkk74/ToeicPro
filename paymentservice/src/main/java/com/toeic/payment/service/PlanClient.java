package com.toeic.payment.service;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.math.BigDecimal;
import java.net.http.HttpClient;
import java.time.Duration;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cloud.client.ServiceInstance;
import org.springframework.cloud.client.circuitbreaker.CircuitBreakerFactory;
import org.springframework.cloud.client.loadbalancer.LoadBalancerClient;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

/**
 * Reads plans from subscriptionservice. Prices always come from here, never from the client.
 * The plan endpoint is public and only returns plans that are still on sale.
 */
@Component
public class PlanClient {

    private static final Logger LOG = LoggerFactory.getLogger(PlanClient.class);
    private static final String SERVICE_ID = "subscriptionservice";

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Plan(Long id, String code, String name, BigDecimal price, Integer durationDays, Boolean isActive) {}

    private final LoadBalancerClient loadBalancerClient;
    private final CircuitBreakerFactory<?, ?> circuitBreakerFactory;
    private final RestClient restClient;

    public PlanClient(LoadBalancerClient loadBalancerClient, CircuitBreakerFactory<?, ?> circuitBreakerFactory) {
        this.loadBalancerClient = loadBalancerClient;
        this.circuitBreakerFactory = circuitBreakerFactory;
        JdkClientHttpRequestFactory requestFactory = new JdkClientHttpRequestFactory(
            HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(1)).build()
        );
        requestFactory.setReadTimeout(Duration.ofSeconds(3));
        this.restClient = RestClient.builder().requestFactory(requestFactory).build();
    }

    /**
     * @return the plan, or null when it does not exist or is no longer on sale
     */
    public Plan findActivePlan(Long planId) {
        return circuitBreakerFactory
            .create(SERVICE_ID)
            .run(
                () -> fetch(planId),
                error -> {
                    LOG.warn("Plan lookup failed for plan {}: {}", planId, error.toString());
                    throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Không lấy được thông tin gói VIP, vui lòng thử lại sau");
                }
            );
    }

    private Plan fetch(Long planId) {
        ServiceInstance instance = loadBalancerClient.choose(SERVICE_ID);
        if (instance == null) {
            throw new IllegalStateException("No available instance of " + SERVICE_ID);
        }
        try {
            Plan plan = restClient.get().uri(instance.getUri() + "/api/plans/{id}", planId).retrieve().body(Plan.class);
            return plan != null && Boolean.TRUE.equals(plan.isActive()) ? plan : null;
        } catch (HttpClientErrorException.NotFound notFound) {
            return null;
        }
    }
}
