package com.toeic.vocab.learn;

import com.toeic.vocab.common.CurrentUser;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Positive;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/vocab/learn")
class LearnController {

    private final LearnService learnService;

    LearnController(LearnService learnService) {
        this.learnService = learnService;
    }

    @GetMapping("/new")
    LearnService.NewWords newWords(
        @AuthenticationPrincipal Jwt jwt,
        @RequestParam(required = false) @Positive Long topicId,
        @RequestParam(defaultValue = "10") @Min(1) @Max(50) int limit
    ) {
        return learnService.newWords(CurrentUser.from(jwt), topicId, limit);
    }

    @PostMapping("/topics/{topicId}/restart")
    LearnService.Restarted restart(@AuthenticationPrincipal Jwt jwt, @PathVariable @Positive long topicId) {
        return learnService.restart(CurrentUser.from(jwt).id(), topicId);
    }

    @PostMapping("/{wordId}")
    LearnService.Learned learn(@AuthenticationPrincipal Jwt jwt, @PathVariable @Positive long wordId) {
        return learnService.learn(CurrentUser.from(jwt), wordId);
    }
}
