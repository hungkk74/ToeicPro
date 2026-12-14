package com.toeic.gateway.web.rest.vm;

import com.toeic.gateway.config.Constants;
import java.util.Collection;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.security.core.GrantedAuthority;

/**
 * Current user as read from the IdP token claims; Keycloak is the only source of truth, the gateway keeps no copy.
 */
public record AccountVM(
    String id,
    String login,
    String firstName,
    String lastName,
    String email,
    String imageUrl,
    boolean activated,
    String langKey,
    Set<String> authorities
) {
    public static AccountVM from(Map<String, Object> claims, Collection<? extends GrantedAuthority> grantedAuthorities) {
        String sub = String.valueOf(claims.get("sub"));
        String username = claims.get("preferred_username") instanceof String name ? name.toLowerCase(Locale.ROOT) : null;
        // Resource-server JWTs from some IdPs carry the id in "uid" and the login in "sub".
        String id = claims.get("uid") instanceof String uid ? uid : sub;
        String login = username != null ? username : (claims.get("uid") != null ? sub : id);
        String firstName = claims.get("given_name") instanceof String given ? given : (String) claims.get("name");
        String email = claims.get("email") instanceof String mail ? mail.toLowerCase(Locale.ROOT) : sub;
        boolean activated = !(claims.get("email_verified") instanceof Boolean verified) || verified;
        return new AccountVM(
            id,
            login,
            firstName,
            (String) claims.get("family_name"),
            email,
            (String) claims.get("picture"),
            activated,
            langKey(claims),
            grantedAuthorities.stream().map(GrantedAuthority::getAuthority).collect(Collectors.toSet())
        );
    }

    private static String langKey(Map<String, Object> claims) {
        if (claims.get("langKey") instanceof String langKey) {
            return langKey;
        }
        if (claims.get("locale") instanceof String locale) {
            return locale.split("[_-]", 2)[0].toLowerCase(Locale.ROOT);
        }
        return Constants.DEFAULT_LANGUAGE;
    }
}
