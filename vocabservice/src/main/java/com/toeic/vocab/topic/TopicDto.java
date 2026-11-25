package com.toeic.vocab.topic;

public record TopicDto(Long id, String name, Short level, long wordCount, long learnedCount, long masteredCount) {}
