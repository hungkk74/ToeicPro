package com.toeic.vocab.word;

import com.toeic.vocab.common.PageResponse;
import java.sql.Timestamp;
import java.time.Clock;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class SavedWordService {

    private final NamedParameterJdbcTemplate jdbc;
    private final WordRepository wordRepository;
    private final WordService wordService;
    private final Clock clock;

    SavedWordService(NamedParameterJdbcTemplate jdbc, WordRepository wordRepository, WordService wordService, Clock clock) {
        this.jdbc = jdbc;
        this.wordRepository = wordRepository;
        this.wordService = wordService;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    PageResponse<WordDto> list(String userId, int page, int size) {
        Map<String, Object> params = Map.of("u", userId, "limit", size, "offset", page * size);
        long total = jdbc.queryForObject("select count(*) from user_saved_word where user_id = :u", params, Long.class);
        List<Long> ids = jdbc.queryForList(
            "select word_id from user_saved_word where user_id = :u order by created_at desc limit :limit offset :offset",
            params,
            Long.class
        );
        Map<Long, Word> words = new HashMap<>();
        wordRepository.findAllById(ids).forEach(w -> words.put(w.getId(), w));
        List<WordDto> content = ids.stream().map(words::get).map(WordDto::from).toList();
        return new PageResponse<>(content, page, size, total, (int) Math.ceil((double) total / size));
    }

    /** Idempotent: saving twice keeps one entry. */
    @Transactional
    void save(String userId, long wordId) {
        wordService.require(wordId);
        jdbc.update(
            "insert into user_saved_word (user_id, word_id, created_at) values (:u, :w, :now) on duplicate key update user_id = user_id",
            Map.of("u", userId, "w", wordId, "now", Timestamp.from(clock.instant()))
        );
    }

    @Transactional
    void remove(String userId, long wordId) {
        jdbc.update("delete from user_saved_word where user_id = :u and word_id = :w", Map.of("u", userId, "w", wordId));
    }
}
