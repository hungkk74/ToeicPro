package com.toeic.vocab.practice;

import com.toeic.vocab.common.CurrentUser;
import jakarta.validation.Valid;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/vocab/practice")
class PracticeController {

    record StartRequest(@Positive Long topicId, @NotNull QuestionMode mode, @NotNull Integer size) {
        @AssertTrue(message = "size phải là 10 hoặc 20")
        boolean isSizeAllowed() {
            return size == null || size == 10 || size == 20;
        }
    }

    private final PracticeService practiceService;

    PracticeController(PracticeService practiceService) {
        this.practiceService = practiceService;
    }

    @PostMapping("/start")
    PracticeService.Started start(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody StartRequest request) {
        return practiceService.start(CurrentUser.from(jwt).id(), request.topicId(), request.mode(), request.size());
    }

    @PostMapping("/{sessionId}/submit")
    PracticeService.Result submit(
        @AuthenticationPrincipal Jwt jwt,
        @PathVariable @Positive long sessionId,
        @Valid @RequestBody QuizDtos.SubmitRequest request
    ) {
        return practiceService.submit(CurrentUser.from(jwt), sessionId, request.answers());
    }
}
