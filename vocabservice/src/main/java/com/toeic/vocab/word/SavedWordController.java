package com.toeic.vocab.word;

import com.toeic.vocab.common.CurrentUser;
import com.toeic.vocab.common.PageResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** "Sổ tay của tôi". */
@RestController
@RequestMapping("/api/vocab/saved-words")
class SavedWordController {

    record SaveRequest(@NotNull @Positive Long wordId) {}

    private final SavedWordService savedWordService;

    SavedWordController(SavedWordService savedWordService) {
        this.savedWordService = savedWordService;
    }

    @GetMapping
    PageResponse<WordDto> list(
        @AuthenticationPrincipal Jwt jwt,
        @RequestParam(defaultValue = "0") @Min(0) int page,
        @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size
    ) {
        return savedWordService.list(CurrentUser.from(jwt).id(), page, size);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void save(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody SaveRequest request) {
        savedWordService.save(CurrentUser.from(jwt).id(), request.wordId());
    }

    @DeleteMapping("/{wordId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void remove(@AuthenticationPrincipal Jwt jwt, @PathVariable @Positive long wordId) {
        savedWordService.remove(CurrentUser.from(jwt).id(), wordId);
    }
}
