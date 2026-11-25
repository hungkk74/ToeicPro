package com.toeic.vocab.review;

import com.toeic.vocab.common.CurrentUser;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/vocab/review")
class ReviewController {

    record ReviewRequest(@NotNull @Positive Long wordId, @NotNull Rating rating) {}

    private final ReviewService reviewService;

    ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @GetMapping("/due")
    List<ReviewService.DueCard> due(
        @AuthenticationPrincipal Jwt jwt,
        @RequestParam(defaultValue = "20") @Min(1) @Max(100) int limit
    ) {
        return reviewService.due(CurrentUser.from(jwt), limit);
    }

    @GetMapping("/summary")
    ReviewService.Summary summary(@AuthenticationPrincipal Jwt jwt) {
        return reviewService.summary(CurrentUser.from(jwt).id());
    }

    @PostMapping
    ReviewService.ReviewResult review(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody ReviewRequest request) {
        return reviewService.review(CurrentUser.from(jwt), request.wordId(), request.rating());
    }
}
