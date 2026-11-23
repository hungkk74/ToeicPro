package com.toeic.exam.service;

import com.toeic.exam.domain.Exam;
import com.toeic.exam.domain.Part;
import com.toeic.exam.domain.Question;
import com.toeic.exam.domain.QuestionGroup;
import com.toeic.exam.domain.enumeration.AnswerOption;
import com.toeic.exam.repository.ExamRepository;
import com.toeic.exam.repository.PartRepository;
import com.toeic.exam.repository.QuestionGroupRepository;
import com.toeic.exam.repository.QuestionRepository;
import com.toeic.exam.service.dto.ExamDTO;
import com.toeic.exam.service.dto.create.FullExamCreateDTO;
import com.toeic.exam.service.dto.create.PartCreateDTO;
import com.toeic.exam.service.dto.create.QuestionCreateDTO;
import com.toeic.exam.service.dto.create.QuestionGroupCreateDTO;
import com.toeic.exam.service.mapper.ExamMapper;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Service xử lý tạo/import trọn gói cấu trúc đề thi (Exam -> Part -> QuestionGroup -> Question).
 */
@Service
@Transactional
public class ExamBulkImportService {

    private static final Logger LOG = LoggerFactory.getLogger(ExamBulkImportService.class);

    private final ExamRepository examRepository;
    private final ExamMapper examMapper;
    private final PartRepository partRepository;
    private final QuestionGroupRepository questionGroupRepository;
    private final QuestionRepository questionRepository;

    public ExamBulkImportService(
        ExamRepository examRepository,
        ExamMapper examMapper,
        PartRepository partRepository,
        QuestionGroupRepository questionGroupRepository,
        QuestionRepository questionRepository
    ) {
        this.examRepository = examRepository;
        this.examMapper = examMapper;
        this.partRepository = partRepository;
        this.questionGroupRepository = questionGroupRepository;
        this.questionRepository = questionRepository;
    }

    public ExamDTO createFullExam(FullExamCreateDTO request) {
        LOG.debug("Request to bulk import Exam: {}", request.getTitle());
        validateStructure(request);

        Exam exam = new Exam();
        exam.setCode(request.getCode());
        exam.setTitle(request.getTitle());
        exam.setCategory(request.getCategory());
        exam.setDurationMinutes(request.getDurationMinutes());
        exam.setTotalQuestions(request.getTotalQuestions());
        exam.setAudioFullUrl(request.getAudioFullUrl());
        exam.setIsPublished(request.getIsPublished());
        exam.setCreatedAt(Instant.now());
        exam = examRepository.save(exam);

        if (request.getParts() == null || request.getParts().isEmpty()) {
            return examMapper.toDto(exam);
        }

        List<Part> partsToSave = new ArrayList<>(request.getParts().size());
        for (PartCreateDTO partDto : request.getParts()) {
            Part part = new Part();
            part.setPartNumber(partDto.getPartNumber());
            part.setName(partDto.getName());
            part.setExam(exam);

            int partTotalQuestions = 0;
            if (partDto.getQuestionGroups() != null) {
                for (QuestionGroupCreateDTO groupDto : partDto.getQuestionGroups()) {
                    if (groupDto.getQuestions() != null) {
                        partTotalQuestions += groupDto.getQuestions().size();
                    }
                }
            }
            part.setTotalQuestions(partTotalQuestions);
            partsToSave.add(part);
        }
        List<Part> savedParts = partRepository.saveAll(partsToSave);

        List<QuestionGroup> groupsToSave = new ArrayList<>();
        List<QuestionGroupCreateDTO> allGroupDtos = new ArrayList<>();

        for (int i = 0; i < request.getParts().size(); i++) {
            PartCreateDTO partDto = request.getParts().get(i);
            Part part = savedParts.get(i);

            if (partDto.getQuestionGroups() != null) {
                for (QuestionGroupCreateDTO groupDto : partDto.getQuestionGroups()) {
                    QuestionGroup group = new QuestionGroup();
                    group.setPassageText(groupDto.getPassageText());
                    group.setImageUrl(groupDto.getImageUrl());
                    group.setAudioUrl(groupDto.getAudioUrl());
                    group.setPart(part);
                    groupsToSave.add(group);
                    allGroupDtos.add(groupDto);
                }
            }
        }
        List<QuestionGroup> savedGroups = questionGroupRepository.saveAll(groupsToSave);

        List<Question> questionsToSave = new ArrayList<>();
        for (int i = 0; i < savedGroups.size(); i++) {
            QuestionGroup group = savedGroups.get(i);
            QuestionGroupCreateDTO groupDto = allGroupDtos.get(i);
            Part part = group.getPart();

            if (groupDto.getQuestions() != null) {
                for (QuestionCreateDTO qDto : groupDto.getQuestions()) {
                    Question question = new Question();
                    question.setQuestionNumber(qDto.getQuestionNumber());
                    question.setContent(qDto.getContent());
                    question.setOptionA(qDto.getOptionA() == null ? "" : qDto.getOptionA());
                    question.setOptionB(qDto.getOptionB() == null ? "" : qDto.getOptionB());
                    question.setOptionC(qDto.getOptionC() == null ? "" : qDto.getOptionC());
                    question.setOptionD(qDto.getOptionD());
                    if (qDto.getCorrectOption() != null) {
                        try {
                            question.setCorrectOption(AnswerOption.valueOf(qDto.getCorrectOption().toUpperCase()));
                        } catch (IllegalArgumentException e) {
                            throw new IllegalArgumentException(
                                "Invalid AnswerOption '" + qDto.getCorrectOption() + "' for question #" + qDto.getQuestionNumber());
                        }
                    } else {
                        throw new IllegalArgumentException(
                            "correctOption is required for question #" + qDto.getQuestionNumber());
                    }
                    question.setExplanation(qDto.getExplanation());
                    question.setQuestionGroup(group);
                    question.setPart(part);
                    questionsToSave.add(question);
                }
            }
        }
        if (!questionsToSave.isEmpty()) {
            questionRepository.saveAll(questionsToSave);
        }

        return examMapper.toDto(exam);
    }

    private static void validateStructure(FullExamCreateDTO request) {
        Set<Integer> questionNumbers = new HashSet<>();
        for (PartCreateDTO partDto : request.getParts() == null ? List.<PartCreateDTO>of() : request.getParts()) {
            if (partDto.getQuestionGroups() == null) {
                continue;
            }
            for (QuestionGroupCreateDTO groupDto : partDto.getQuestionGroups()) {
                if (groupDto.getQuestions() == null) {
                    continue;
                }
                for (QuestionCreateDTO qDto : groupDto.getQuestions()) {
                    if (!questionNumbers.add(qDto.getQuestionNumber())) {
                        throw new IllegalArgumentException("Trùng số thứ tự câu hỏi #" + qDto.getQuestionNumber());
                    }
                    if (Objects.equals(partDto.getPartNumber(), 2) && "D".equalsIgnoreCase(qDto.getCorrectOption())) {
                        throw new IllegalArgumentException(
                            "Part 2 chỉ có 3 đáp án A-C, câu #" + qDto.getQuestionNumber() + " không thể có đáp án đúng là D"
                        );
                    }
                }
            }
        }
        if (!Objects.equals(request.getTotalQuestions(), questionNumbers.size())) {
            throw new IllegalArgumentException(
                "totalQuestions (" + request.getTotalQuestions() + ") không khớp số câu thực tế (" + questionNumbers.size() + ")"
            );
        }
    }
}
