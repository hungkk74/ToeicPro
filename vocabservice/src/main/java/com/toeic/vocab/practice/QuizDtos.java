package com.toeic.vocab.practice;

import com.toeic.vocab.word.WordDto;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.util.List;

/** Request/response shapes shared by practice and the daily challenge. */
public final class QuizDtos {

    private QuizDtos() {}

    /** Sent before submission: never includes the correct option. */
    public record QuestionDto(long questionId, int position, String prompt, String audioUrl, List<String> options, QuestionMode mode) {}

    public record Answer(
        @NotNull @Positive Long questionId,
        @NotNull @Min(0) @Max(QuestionFactory.OPTION_COUNT - 1) Integer selectedIndex,
        @Min(0) Long timeMs
    ) {}

    /** May be empty: a challenge where every question timed out still has to be submitted (all wrong). */
    public record SubmitRequest(@NotNull @Size(max = 50) List<@Valid @NotNull Answer> answers) {}

    public record QuestionResult(long questionId, Integer selectedIndex, int correctIndex, boolean correct, WordDto word) {}
}
