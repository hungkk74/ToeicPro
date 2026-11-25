package com.toeic.vocab.practice;

import java.util.Random;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
class QuestionFactoryConfig {

    /** java.util.Random is thread-safe, unlike RandomGenerator.getDefault(). */
    @Bean
    QuestionFactory questionFactory() {
        return new QuestionFactory(new Random());
    }
}
