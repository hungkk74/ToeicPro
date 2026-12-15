package com.toeic.vocab.common;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Clock;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.regex.Pattern;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Fixed one-minute window per user and endpoint group, in memory.
 * ponytail: single-instance limit; move to a shared store if the service is ever scaled out.
 */
class RateLimitFilter extends OncePerRequestFilter {

    private static final Pattern SUBMIT = Pattern.compile("^/api/vocab/(practice|challenges)/[^/]+/submit$");
    private static final Pattern FLASHCARD = Pattern.compile("^/api/vocab/learn/[^/]+$");
    private static final String FLASHCARD_GROUP = "flashcard";
    private static final int MAX_TRACKED_KEYS = 10_000;

    private record Window(long minute, AtomicInteger count) {}

    private final Map<String, Window> windows = new ConcurrentHashMap<>();
    private final VocabProperties.RateLimit limits;
    private final Clock clock;

    RateLimitFilter(VocabProperties.RateLimit limits, Clock clock) {
        this.limits = limits;
        this.clock = clock;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return !"POST".equals(request.getMethod()) || group(request.getRequestURI()) == null;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
        throws ServletException, IOException {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String group = group(request.getRequestURI());
        if (!(auth instanceof JwtAuthenticationToken token) || CurrentUser.isAdmin(token.getToken())) {
            chain.doFilter(request, response);
            return;
        }
        long minute = clock.millis() / 60_000;
        if (windows.size() > MAX_TRACKED_KEYS) {
            windows.values().removeIf(w -> w.minute() < minute);
        }
        Window window = windows.compute(group + ':' + token.getToken().getSubject(), (key, old) ->
            old == null || old.minute() != minute ? new Window(minute, new AtomicInteger()) : old
        );
        int limit = FLASHCARD_GROUP.equals(group) ? limits.flashcardPerMinute() : limits.submitPerMinute();
        if (window.count().incrementAndGet() > limit) {
            response.setStatus(429);
            response.setContentType("application/problem+json");
            response.setCharacterEncoding("UTF-8");
            response.getWriter().write("{\"status\":429,\"title\":\"Too Many Requests\",\"detail\":\"Thao tác quá nhanh, vui lòng thử lại sau ít phút\"}");
            return;
        }
        chain.doFilter(request, response);
    }

    private static String group(String path) {
        if (FLASHCARD.matcher(path).matches()) return FLASHCARD_GROUP;
        return SUBMIT.matcher(path).matches() ? "submit" : null;
    }
}
