package com.toeic.vocab.word;

import com.toeic.vocab.common.ApiException;
import com.toeic.vocab.common.PageResponse;
import com.toeic.vocab.topic.TopicRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class WordService {

    private final WordRepository wordRepository;
    private final TopicRepository topicRepository;

    WordService(WordRepository wordRepository, TopicRepository topicRepository) {
        this.wordRepository = wordRepository;
        this.topicRepository = topicRepository;
    }

    public PageResponse<WordDto> wordsOfTopic(long topicId, int page, int size) {
        if (!topicRepository.existsById(topicId)) {
            throw ApiException.notFound("Chủ đề không tồn tại: " + topicId);
        }
        return PageResponse.of(wordRepository.findByTopicIdOrderById(topicId, PageRequest.of(page, size)), WordDto::from);
    }

    public Word require(long wordId) {
        return wordRepository.findById(wordId).orElseThrow(() -> ApiException.notFound("Từ vựng không tồn tại: " + wordId));
    }
}
