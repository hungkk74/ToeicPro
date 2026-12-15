package com.toeic.vocab.common;

import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import java.net.http.HttpClient;
import java.time.Duration;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.cloud.client.ServiceInstance;
import org.springframework.cloud.client.discovery.DiscoveryClient;
import org.springframework.http.HttpHeaders;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

/**
 * Asks subscriptionservice whether the caller is VIP. Not transactional by design: call it before opening a transaction.
 * Any failure answers "not VIP", so the free daily limit still applies when subscriptionservice is unreachable.
 */
@Component
public class VipStatusClient {

    private static final Logger LOG = LoggerFactory.getLogger(VipStatusClient.class);
    private static final String SERVICE_ID = "subscriptionservice";

    private final ObjectProvider<DiscoveryClient> discoveryClient;
    private final RestClient restClient;
    // A fresh purchase must unlock within seconds, so "not VIP" is only remembered briefly; "VIP" is remembered longer.
    private final Cache<String, Boolean> vipUsers = Caffeine.newBuilder().maximumSize(10_000).expireAfterWrite(Duration.ofMinutes(1)).build();
    private final Cache<String, Boolean> freeUsers = Caffeine.newBuilder().maximumSize(10_000).expireAfterWrite(Duration.ofSeconds(10)).build();

    public VipStatusClient(ObjectProvider<DiscoveryClient> discoveryClient) {
        this.discoveryClient = discoveryClient;
        JdkClientHttpRequestFactory requestFactory = new JdkClientHttpRequestFactory(
            HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(1)).build()
        );
        requestFactory.setReadTimeout(Duration.ofSeconds(3));
        this.restClient = RestClient.builder().requestFactory(requestFactory).build();
    }

    public boolean isVip(Jwt jwt) {
        if (CurrentUser.isAdmin(jwt)) {
            return true;
        }
        // subscriptionservice keys subscriptions by login name, not by the JWT subject used as vocab user id.
        String login = jwt.getClaimAsString("preferred_username");
        if (login == null || login.isBlank()) {
            return false;
        }
        if (vipUsers.getIfPresent(login) != null) {
            return true;
        }
        if (freeUsers.getIfPresent(login) != null) {
            return false;
        }
        Boolean active = fetch(login, jwt.getTokenValue());
        if (active == null) {
            return false;
        }
        (active ? vipUsers : freeUsers).put(login, Boolean.TRUE);
        return active;
    }

    private Boolean fetch(String login, String token) {
        DiscoveryClient client = discoveryClient.getIfAvailable();
        List<ServiceInstance> instances = client == null ? List.of() : client.getInstances(SERVICE_ID);
        if (instances.isEmpty()) {
            LOG.warn("No instance of {} to check VIP status", SERVICE_ID);
            return null;
        }
        try {
            return restClient
                .get()
                .uri(instances.getFirst().getUri() + "/api/subscriptions/user/{login}/active", login)
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                .retrieve()
                .body(Boolean.class);
        } catch (RuntimeException e) {
            LOG.warn("VIP status check failed: {}", e.toString());
            return null;
        }
    }
}
