package com.toeic.vocab.common;

import org.springframework.security.oauth2.jwt.Jwt;

/** userId is the JWT `sub`; the display name never falls back to email. */
public record CurrentUser(String id, String displayName) {

    public static CurrentUser from(Jwt jwt) {
        String sub = jwt.getSubject();
        String name = firstNonBlank(jwt.getClaimAsString("name"), jwt.getClaimAsString("given_name"));
        return new CurrentUser(sub, name != null ? name : anonymousName(sub));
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
