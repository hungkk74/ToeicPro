package com.toeic.vocab.stats;

import com.toeic.vocab.common.CurrentUser;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/vocab/stats")
class StatsController {

    private final StatsService statsService;

    StatsController(StatsService statsService) {
        this.statsService = statsService;
    }

    @GetMapping("/me")
    StatsService.MyStats me(@AuthenticationPrincipal Jwt jwt) {
        return statsService.me(CurrentUser.from(jwt).id());
    }
}
