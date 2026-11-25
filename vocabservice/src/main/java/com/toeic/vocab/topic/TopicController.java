package com.toeic.vocab.topic;

import com.toeic.vocab.common.CurrentUser;
import com.toeic.vocab.common.PageResponse;
import com.toeic.vocab.word.WordDto;
import com.toeic.vocab.word.WordService;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/vocab/topics")
class TopicController {

    private final TopicRepository topicRepository;
    private final WordService wordService;

    TopicController(TopicRepository topicRepository, WordService wordService) {
        this.topicRepository = topicRepository;
        this.wordService = wordService;
    }

    @GetMapping
    List<TopicDto> topics(@AuthenticationPrincipal Jwt jwt) {
        return topicRepository
            .findAllWithProgress(CurrentUser.from(jwt).id())
            .stream()
            .map(t -> new TopicDto(t.getId(), t.getName(), t.getLevel(), t.getWordCount(), t.getLearnedCount(), t.getMasteredCount()))
            .toList();
    }

    @GetMapping("/{id}/words")
    PageResponse<WordDto> words(
        @PathVariable long id,
        @RequestParam(defaultValue = "0") @Min(0) int page,
        @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size
    ) {
        return wordService.wordsOfTopic(id, page, size);
    }
}
