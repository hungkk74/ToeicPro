package com.toeic.vocab.learn;

import com.toeic.vocab.common.CurrentUser;
import com.toeic.vocab.common.VipStatusClient;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/vocab/learn")
class LearnController {

    record AnswerRequest(@NotNull Boolean known) {}

    private final LearnService learnService;
    private final VipStatusClient vipStatusClient;

    LearnController(LearnService learnService, VipStatusClient vipStatusClient) {
        this.learnService = learnService;
        this.vipStatusClient = vipStatusClient;
    }

    @GetMapping("/cards")
    LearnService.Cards cards(
        @AuthenticationPrincipal Jwt jwt,
        @RequestParam(required = false) @Positive Long topicId,
        @RequestParam(defaultValue = "20") @Min(1) @Max(50) int limit
    ) {
        return learnService.cards(CurrentUser.from(jwt), vipStatusClient.isVip(jwt), topicId, limit);
    }

    @PostMapping("/{wordId}")
    LearnService.Answered answer(@AuthenticationPrincipal Jwt jwt, @PathVariable @Positive long wordId, @Valid @RequestBody AnswerRequest request) {
        return learnService.answer(CurrentUser.from(jwt), vipStatusClient.isVip(jwt), wordId, request.known());
    }
}
