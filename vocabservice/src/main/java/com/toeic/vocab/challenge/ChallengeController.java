package com.toeic.vocab.challenge;

import com.toeic.vocab.common.CurrentUser;
import com.toeic.vocab.practice.QuizDtos;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/vocab/challenges")
class ChallengeController {

    private final ChallengeService challengeService;

    ChallengeController(ChallengeService challengeService) {
        this.challengeService = challengeService;
    }

    @GetMapping("/today")
    ChallengeService.Today today(@AuthenticationPrincipal Jwt jwt) {
        return challengeService.today(CurrentUser.from(jwt).id());
    }

    @PostMapping("/{id}/start")
    ChallengeService.Started start(@AuthenticationPrincipal Jwt jwt, @PathVariable @Positive long id) {
        return challengeService.start(CurrentUser.from(jwt).id(), id);
    }

    @PostMapping("/{id}/submit")
    ChallengeService.Result submit(
        @AuthenticationPrincipal Jwt jwt,
        @PathVariable @Positive long id,
        @Valid @RequestBody QuizDtos.SubmitRequest request
    ) {
        return challengeService.submit(CurrentUser.from(jwt), id, request.answers());
    }
}
