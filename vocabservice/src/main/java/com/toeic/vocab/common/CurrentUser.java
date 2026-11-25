package com.toeic.vocab.common;

import java.util.Collection;
import org.springframework.security.oauth2.jwt.Jwt;

/** userId is the JWT `sub`; the display name never falls back to email. */
public record CurrentUser(String id, String displayName, boolean admin) {

    private static final String ADMIN_ROLE = "ROLE_ADMIN";
    private static final String CLAIMS_NAMESPACE = "https://www.jhipster.tech/";

    public CurrentUser(String id, String displayName) {
        this(id, displayName, false);
    }

    public static CurrentUser from(Jwt jwt) {
        String sub = jwt.getSubject();
        String name = firstNonBlank(jwt.getClaimAsString("name"), jwt.getClaimAsString("given_name"));
        return new CurrentUser(sub, name != null ? name : anonymousName(sub), isAdmin(jwt));
    }

    /** Admin if any role claim the realm emits (`groups`, `roles`, namespaced `roles`) carries ROLE_ADMIN. */
    public static boolean isAdmin(Jwt jwt) {
        for (String claim : new String[] {"groups", "roles", CLAIMS_NAMESPACE + "roles"}) {
            if (jwt.getClaim(claim) instanceof Collection<?> roles && roles.contains(ADMIN_ROLE)) {
                return true;
            }
        }
        return false;
    }

    private static String anonymousName(String sub) {
        String tail = sub.length() > 4 ? sub.substring(sub.length() - 4) : sub;
        return "User" + tail;
    }

    private static String firstNonBlank(String a, String b) {
        if (a != null && !a.isBlank()) return a;
        return b != null && !b.isBlank() ? b : null;
    }
}
