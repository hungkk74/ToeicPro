-- MySQL 8. Every DATETIME(6) holds UTC: the driver session time zone is forced to UTC (see application.yml).

CREATE TABLE vocab_topic (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    name       VARCHAR(120) NOT NULL,
    level      SMALLINT,
    sort_order INT NOT NULL DEFAULT 0,
    CONSTRAINT uq_vocab_topic_name UNIQUE (name)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

CREATE TABLE vocab_word (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    topic_id   BIGINT       NOT NULL,
    word       VARCHAR(120) NOT NULL,
    ipa        VARCHAR(120),
    pos        VARCHAR(30),
    meaning_vi VARCHAR(500) NOT NULL,
    example_en TEXT,
    example_vi TEXT,
    audio_url  VARCHAR(500),
    level      SMALLINT,
    toeic_part SMALLINT,
    CONSTRAINT uq_vocab_word_topic_word UNIQUE (topic_id, word),
    CONSTRAINT fk_vocab_word_topic FOREIGN KEY (topic_id) REFERENCES vocab_topic (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

CREATE TABLE user_word_progress (
    user_id          VARCHAR(64) NOT NULL,
    word_id          BIGINT      NOT NULL,
    box              SMALLINT    NOT NULL DEFAULT 1,
    next_review_at   DATETIME(6) NOT NULL,
    correct_count    INT         NOT NULL DEFAULT 0,
    wrong_count      INT         NOT NULL DEFAULT 0,
    last_reviewed_at DATETIME(6),
    PRIMARY KEY (user_id, word_id),
    CONSTRAINT ck_progress_box CHECK (box BETWEEN 1 AND 5),
    CONSTRAINT fk_progress_word FOREIGN KEY (word_id) REFERENCES vocab_word (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;
CREATE INDEX idx_progress_user_next_review ON user_word_progress (user_id, next_review_at);

CREATE TABLE user_saved_word (
    user_id    VARCHAR(64) NOT NULL,
    word_id    BIGINT      NOT NULL,
    created_at DATETIME(6) NOT NULL,
    PRIMARY KEY (user_id, word_id),
    CONSTRAINT fk_saved_word FOREIGN KEY (word_id) REFERENCES vocab_word (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

CREATE TABLE user_daily_stat (
    user_id     VARCHAR(64) NOT NULL,
    stat_date   DATE        NOT NULL,
    new_words   INT         NOT NULL DEFAULT 0,
    reviewed    INT         NOT NULL DEFAULT 0,
    correct     INT         NOT NULL DEFAULT 0,
    practice_xp INT         NOT NULL DEFAULT 0,
    PRIMARY KEY (user_id, stat_date)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

CREATE TABLE practice_session (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id       VARCHAR(64) NOT NULL,
    mode          VARCHAR(20) NOT NULL,
    created_at    DATETIME(6) NOT NULL,
    submitted_at  DATETIME(6),
    correct_count INT,
    total         INT         NOT NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;
CREATE INDEX idx_practice_session_user ON practice_session (user_id, created_at);

CREATE TABLE practice_question (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    session_id    BIGINT   NOT NULL,
    word_id       BIGINT   NOT NULL,
    position      SMALLINT NOT NULL,
    options       JSON     NOT NULL,
    correct_index SMALLINT NOT NULL,
    CONSTRAINT fk_practice_question_session FOREIGN KEY (session_id) REFERENCES practice_session (id) ON DELETE CASCADE,
    CONSTRAINT fk_practice_question_word FOREIGN KEY (word_id) REFERENCES vocab_word (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

CREATE TABLE vocab_challenge (
    id             BIGINT AUTO_INCREMENT PRIMARY KEY,
    challenge_date DATE        NOT NULL,
    created_at     DATETIME(6) NOT NULL,
    CONSTRAINT uq_vocab_challenge_date UNIQUE (challenge_date)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

CREATE TABLE vocab_challenge_question (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    challenge_id  BIGINT   NOT NULL,
    word_id       BIGINT   NOT NULL,
    position      SMALLINT NOT NULL,
    options       JSON     NOT NULL,
    correct_index SMALLINT NOT NULL,
    CONSTRAINT fk_challenge_question_challenge FOREIGN KEY (challenge_id) REFERENCES vocab_challenge (id) ON DELETE CASCADE,
    CONSTRAINT fk_challenge_question_word FOREIGN KEY (word_id) REFERENCES vocab_word (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

CREATE TABLE vocab_attempt (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    challenge_id  BIGINT      NOT NULL,
    user_id       VARCHAR(64) NOT NULL,
    started_at    DATETIME(6) NOT NULL,
    submitted_at  DATETIME(6),
    score         INT,
    correct_count INT,
    total_time_ms BIGINT,
    CONSTRAINT uq_attempt_challenge_user UNIQUE (challenge_id, user_id),
    CONSTRAINT fk_attempt_challenge FOREIGN KEY (challenge_id) REFERENCES vocab_challenge (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

-- ref_id is NOT NULL so the unique key really deduplicates (NULLs never collide in a unique index).
CREATE TABLE xp_event (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id    VARCHAR(64) NOT NULL,
    source     VARCHAR(20) NOT NULL,
    ref_id     VARCHAR(64) NOT NULL,
    event_date DATE        NOT NULL,
    xp         INT         NOT NULL,
    created_at DATETIME(6) NOT NULL,
    CONSTRAINT uq_xp_event_dedup UNIQUE (user_id, source, ref_id, event_date)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;
CREATE INDEX idx_xp_event_user_created ON xp_event (user_id, created_at);

-- display_name is kept here too so the all-time board needs no join.
CREATE TABLE user_xp (
    user_id      VARCHAR(64) PRIMARY KEY,
    display_name VARCHAR(100),
    total_xp     BIGINT NOT NULL DEFAULT 0
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;
CREATE INDEX idx_user_xp_total ON user_xp (total_xp DESC);

CREATE TABLE leaderboard_weekly (
    week_start   DATE         NOT NULL,
    user_id      VARCHAR(64)  NOT NULL,
    display_name VARCHAR(100) NOT NULL,
    points       INT          NOT NULL DEFAULT 0,
    PRIMARY KEY (week_start, user_id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;
CREATE INDEX idx_leaderboard_weekly_points ON leaderboard_weekly (week_start, points DESC);
