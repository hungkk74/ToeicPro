package com.toeic.exam.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.toeic.exam.domain.ExamAttempt;
import com.toeic.exam.domain.Question;
import com.toeic.exam.domain.QuestionGroup;
import com.toeic.exam.domain.UserAnswer;
import com.toeic.exam.domain.enumeration.AnswerOption;
import com.toeic.exam.domain.enumeration.AttemptStatus;
import com.toeic.exam.repository.ExamAttemptRepository;
import com.toeic.exam.repository.UserAnswerRepository;
import com.toeic.exam.service.dto.review.ExamReviewDTO;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

class ExamReviewServiceTest {

    private final ExamAttemptRepository attempts = mock(ExamAttemptRepository.class);
    private final UserAnswerRepository answers = mock(UserAnswerRepository.class);
    private final SubscriptionClient subscriptions = mock(SubscriptionClient.class);
    private final ExamReviewService service = new ExamReviewService(attempts, answers, subscriptions);

    @BeforeEach
    void completedAttemptWithOneWrongAnswer() {
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken("alice", "n/a", List.of()));
        ExamAttempt attempt = new ExamAttempt();
        attempt.setUserId("alice");
        attempt.setStatus(AttemptStatus.COMPLETED);
        attempt.setCorrectAnswers(0);
        attempt.setWrongAnswers(1);
        attempt.setSkippedAnswers(0);
        QuestionGroup group = new QuestionGroup();
        group.setPassageText("transcript");
        Question question = new Question();
        question.setQuestionGroup(group);
        question.setCorrectOption(AnswerOption.A);
        question.setExplanation("because");
        UserAnswer answer = new UserAnswer();
        answer.setQuestion(question);
        answer.setIsCorrect(false);
        when(attempts.findOneWithToOneRelationships(1L)).thenReturn(Optional.of(attempt));
        when(answers.findByExamAttemptIdWithQuestion(1L)).thenReturn(List.of(answer));
    }

    @AfterEach
    void clearSecurity() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void onlyVipSeesExplanationAndTranscript() {
        when(subscriptions.hasActiveSubscription("alice")).thenReturn(true);
        ExamReviewDTO vip = service.getExamReview(1L);
        assertThat(vip.questions().getFirst().explanation()).isEqualTo("because");
        assertThat(vip.questions().getFirst().transcript()).isEqualTo("transcript");

        for (Boolean status : new Boolean[] { false, null }) {
            when(subscriptions.hasActiveSubscription("alice")).thenReturn(status);
            ExamReviewDTO locked = service.getExamReview(1L);
            assertThat(locked.vip()).isEqualTo(status);
            assertThat(locked.questions().getFirst().correctOption()).isEqualTo(AnswerOption.A);
            assertThat(locked.questions().getFirst().explanation()).isNull();
            assertThat(locked.questions().getFirst().transcript()).isNull();
        }
    }
}
