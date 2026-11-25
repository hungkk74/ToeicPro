package com.toeic.vocab.leaderboard;

import com.toeic.vocab.common.ApiException;
import com.toeic.vocab.common.CurrentUser;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import java.util.List;
import java.util.Locale;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/vocab/leaderboard")
class LeaderboardController {

    record LeaderboardResponse(String scope, List<LeaderboardRepository.Entry> entries, LeaderboardRepository.MyRank me) {}

    private final LeaderboardService leaderboardService;

    LeaderboardController(LeaderboardService leaderboardService) {
        this.leaderboardService = leaderboardService;
    }

    @GetMapping
    LeaderboardResponse leaderboard(
        @AuthenticationPrincipal Jwt jwt,
        @RequestParam(defaultValue = "week") String scope,
        @RequestParam(defaultValue = "50") @Min(1) @Max(LeaderboardService.MAX_LIMIT) int limit
    ) {
        LeaderboardService.Scope parsed = parse(scope);
        List<LeaderboardRepository.Entry> top = leaderboardService.top(parsed, leaderboardService.currentWeek());
        return new LeaderboardResponse(
            parsed.name().toLowerCase(Locale.ROOT),
            top.subList(0, Math.min(limit, top.size())),
            leaderboardService.myRank(parsed, CurrentUser.from(jwt).id())
        );
    }

    private static LeaderboardService.Scope parse(String scope) {
        return switch (scope.toLowerCase(Locale.ROOT)) {
            case "week" -> LeaderboardService.Scope.WEEK;
            case "all" -> LeaderboardService.Scope.ALL;
            default -> throw ApiException.badRequest("scope phải là week hoặc all");
        };
    }
}
