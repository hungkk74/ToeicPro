package com.toeic.vocab.common;

import jakarta.servlet.DispatcherType;
import java.time.Clock;
import java.util.List;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtValidators;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.server.resource.web.authentication.BearerTokenAuthenticationFilter;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
class SecurityConfig {

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http, VocabProperties properties, Clock clock) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth ->
                auth
                    // Lets an unhandled exception reach Boot's /error and come back as 500, not a misleading 403.
                    .dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()
                    .requestMatchers("/management/health", "/management/health/**", "/management/info").permitAll()
                    .requestMatchers("/api/**").authenticated()
                    .anyRequest().denyAll()
            )
            .oauth2ResourceServer(oauth -> oauth.jwt(Customizer.withDefaults()))
            // Created here, not as a bean, so Boot does not also register it as a plain servlet filter.
            .addFilterAfter(new RateLimitFilter(properties.rateLimit(), clock), BearerTokenAuthenticationFilter.class);
        return http.build();
    }

    /** Validates tokens issued by the existing Keycloak realm: signature (JWKS), expiry, issuer and audience. */
    @Bean
    JwtDecoder jwtDecoder(VocabProperties properties) {
        String issuer = properties.jwt().issuerUri();
        if (issuer == null || issuer.isBlank()) {
            throw new IllegalStateException("Thiếu cấu hình vocab.jwt.issuer-uri (VOCAB_JWT_ISSUER_URI)");
        }
        // Keys are fetched from the JWKS endpoint on first use, so the service can start before Keycloak is reachable.
        NimbusJwtDecoder decoder = NimbusJwtDecoder.withJwkSetUri(properties.jwt().jwkSetUri()).build();
        decoder.setJwtValidator(
            new DelegatingOAuth2TokenValidator<>(JwtValidators.createDefaultWithIssuer(issuer), audienceValidator(properties.jwt().audiences()))
        );
        return decoder;
    }

    private static OAuth2TokenValidator<Jwt> audienceValidator(List<String> allowed) {
        return jwt -> {
            List<String> audience = jwt.getAudience();
            return audience != null && audience.stream().anyMatch(allowed::contains)
                ? OAuth2TokenValidatorResult.success()
                : OAuth2TokenValidatorResult.failure(new OAuth2Error("invalid_token", "Audience không hợp lệ", null));
        };
    }
}
