package com.toeic.exam.service;

import com.toeic.exam.domain.ExamAttempt;
import com.toeic.exam.domain.Part;
import com.toeic.exam.domain.Question;
import com.toeic.exam.domain.UserAnswer;
import com.toeic.exam.domain.enumeration.AttemptStatus;
import com.toeic.exam.repository.ExamAttemptRepository;
import com.toeic.exam.repository.UserAnswerRepository;
import com.toeic.exam.security.AuthoritiesConstants;
import com.toeic.exam.security.SecurityUtils;
import com.toeic.exam.service.dto.review.ExamReviewDTO;
import com.toeic.exam.service.dto.review.PartScoreSummaryDTO;
import com.toeic.exam.service.dto.review.QuestionReviewDTO;
import jakarta.persistence.EntityNotFoundException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

/**
 * Service xử lý xem lại và thống kê bài thi TOEIC.
 */
// No class transaction: the VIP check is an HTTP call, and both queries fetch everything read below.
@Service
public class ExamReviewService {

    private static final Logger LOG = LoggerFactory.getLogger(ExamReviewService.class);

    private final ExamAttemptRepository examAttemptRepository;
    private final UserAnswerRepository userAnswerRepository;
    private final SubscriptionClient subscriptionClient;

    public ExamReviewService(
        ExamAttemptRepository examAttemptRepository,
        UserAnswerRepository userAnswerRepository,
        SubscriptionClient subscriptionClient
    ) {
        this.examAttemptRepository = examAttemptRepository;
        this.userAnswerRepository = userAnswerRepository;
        this.subscriptionClient = subscriptionClient;
    }

    public ExamReviewDTO getExamReview(Long attemptId) {
        LOG.debug("Request to get review for ExamAttempt : {}", attemptId);

        ExamAttempt attempt = examAttemptRepository.findOneWithToOneRelationships(attemptId)
            .orElseThrow(() -> new EntityNotFoundException("ExamAttempt not found with id: " + attemptId));

        if (attempt.getStatus() != AttemptStatus.COMPLETED) {
            throw new IllegalStateException("Exam attempt is not completed yet. Review is only available after submission.");
        }

        SecurityUtils.checkOwnershipOrAdmin(attempt.getUserId(), "Bạn không có quyền xem lại bài thi này!");

        boolean canViewAnswers = attempt.canViewAnswers();
        // Explanations and transcripts are the VIP benefit; answers and scores stay free.
        Boolean vip = canViewAnswers ? vipStatus() : null;
        boolean showDetails = Boolean.TRUE.equals(vip);

        List<UserAnswer> userAnswers = userAnswerRepository.findByExamAttemptIdWithQuestion(attemptId);

        Map<Integer, int[]> partStatsMap = new TreeMap<>();
        Map<Integer, String> partNameMap = new HashMap<>();
        List<QuestionReviewDTO> questionReviews = new ArrayList<>(userAnswers.size());

        for (UserAnswer ua : userAnswers) {
            Question q = ua.getQuestion();
            Part part = q != null ? q.getPart() : null;
            Integer partNumber = part != null ? part.getPartNumber() : 0;
            String partName = part != null ? part.getName() : "Part " + partNumber;

            if (partNumber > 0) {
                partNameMap.putIfAbsent(partNumber, partName);
                int[] stats = partStatsMap.computeIfAbsent(partNumber, k -> new int[2]);
                stats[1]++; // total questions
                if (Boolean.TRUE.equals(ua.getIsCorrect())) {
                    stats[0]++; // correct questions
                }
            }

            // Chỉ đính kèm transcript nếu được phép xem đáp án và câu làm sai và có passageText
            String transcript = null;
            if (showDetails && Boolean.FALSE.equals(ua.getIsCorrect()) && q != null && q.getQuestionGroup() != null) {
                transcript = q.getQuestionGroup().getPassageText();
            }

            QuestionReviewDTO qDTO = new QuestionReviewDTO(
                q != null ? q.getId() : null,
                q != null ? q.getQuestionNumber() : null,
                partNumber,
                q != null ? q.getContent() : null,
                q != null ? q.getImageUrl() : null,
                q != null ? q.getAudioUrl() : null,
                q != null ? q.getOptionA() : null,
                q != null ? q.getOptionB() : null,
                q != null ? q.getOptionC() : null,
                q != null ? q.getOptionD() : null,
                ua.getSelectedOption(),
                canViewAnswers && q != null ? q.getCorrectOption() : null,
                canViewAnswers ? ua.getIsCorrect() : null,
                showDetails && q != null ? q.getExplanation() : null,
                transcript,
                ua.getTimeSpentSeconds()
            );
            questionReviews.add(qDTO);
        }

        List<PartScoreSummaryDTO> partSummaries = new ArrayList<>();
        for (Map.Entry<Integer, int[]> entry : partStatsMap.entrySet()) {
            Integer pNum = entry.getKey();
            int[] stats = entry.getValue();
            partSummaries.add(new PartScoreSummaryDTO(
                pNum,
                partNameMap.getOrDefault(pNum, "Part " + pNum),
                stats[0],
                stats[1]
            ));
        }

        return new ExamReviewDTO(
            attempt.getId(),
            attempt.getExam() != null ? attempt.getExam().getId() : null,
            attempt.getExam() != null ? attempt.getExam().getTitle() : null,
            attempt.getUserId(),
            attempt.getStatus(),
            attempt.getTotalScore(),
            attempt.getListeningScore(),
            attempt.getReadingScore(),
            attempt.getCorrectAnswers(),
            attempt.getWrongAnswers(),
            attempt.getSkippedAnswers(),
            attempt.getTimeSpentSeconds(),
            attempt.getStartedAt(),
            attempt.getCompletedAt(),
            partSummaries,
            questionReviews,
            canViewAnswers,
            vip
        );
    }

    private Boolean vipStatus() {
        if (SecurityUtils.hasCurrentUserThisAuthority(AuthoritiesConstants.ADMIN)) {
            return true;
        }
        return SecurityUtils.getCurrentUserLogin().map(subscriptionClient::hasActiveSubscription).orElse(null);
    }
}
