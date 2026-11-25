package com.toeic.vocab.word;

public record WordDto(
    Long id,
    Long topicId,
    String word,
    String ipa,
    String pos,
    String meaningVi,
    String exampleEn,
    String exampleVi,
    String audioUrl,
    Short level,
    Short toeicPart
) {
    public static WordDto from(Word w) {
        return new WordDto(
            w.getId(),
            w.getTopicId(),
            w.getWord(),
            w.getIpa(),
            w.getPos(),
            w.getMeaningVi(),
            w.getExampleEn(),
            w.getExampleVi(),
            w.getAudioUrl(),
            w.getLevel(),
            w.getToeicPart()
        );
    }
}
