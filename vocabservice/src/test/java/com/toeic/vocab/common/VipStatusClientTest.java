package com.toeic.vocab.common;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.cloud.client.discovery.DiscoveryClient;
import org.springframework.security.oauth2.jwt.Jwt;

class VipStatusClientTest {

    @SuppressWarnings("unchecked")
    private final ObjectProvider<DiscoveryClient> noDiscovery = mock(ObjectProvider.class);
    private final VipStatusClient client = new VipStatusClient(noDiscovery);

    private static Jwt jwt(String login, List<String> roles) {
        return Jwt.withTokenValue("t").header("alg", "none").subject("sub-1").claim("preferred_username", login).claim("roles", roles).build();
    }

    @Test
    void adminIsAlwaysUnlimited() {
        assertThat(client.isVip(jwt("root", List.of("ROLE_ADMIN")))).isTrue();
    }

    @Test
    void unreachableSubscriptionServiceMeansNotVip() {
        assertThat(client.isVip(jwt("user1", List.of("ROLE_USER")))).isFalse();
    }

    @Test
    void missingLoginMeansNotVip() {
        assertThat(client.isVip(jwt(null, List.of()))).isFalse();
    }
}
