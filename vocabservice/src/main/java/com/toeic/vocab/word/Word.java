package com.toeic.vocab.word;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;

/** Read-only catalog entry; the topic is referenced by id to avoid lazy loading. */
@Entity
@Table(name = "vocab_word")
@Getter
@NoArgsConstructor
public class Word {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "topic_id", nullable = false)
    private Long topicId;

    @Column(nullable = false)
    private String word;

    private String ipa;
    private String pos;

    @Column(name = "meaning_vi", nullable = false)
    private String meaningVi;

    @Column(name = "example_en")
    private String exampleEn;

    @Column(name = "example_vi")
    private String exampleVi;

    @Column(name = "audio_url")
    private String audioUrl;

    private Short level;

    @Column(name = "toeic_part")
    private Short toeicPart;
}
