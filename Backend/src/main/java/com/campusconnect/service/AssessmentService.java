package com.campusconnect.service;

import com.campusconnect.dto.AssessmentRequestDTO;
import com.campusconnect.dto.AssessmentResponseDTO;
import com.campusconnect.dto.StudentAssessmentResponseDTO;
import com.campusconnect.dto.SubmissionRequestDTO;
import com.campusconnect.dto.SubmissionResponseDTO;
import com.campusconnect.model.Assessment;
import com.campusconnect.model.Question;
import com.campusconnect.model.Submission;
import com.campusconnect.repository.AssessmentRepository;
import com.campusconnect.repository.SubmissionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AssessmentService {

    private final AssessmentRepository assessmentRepository;
    private final SubmissionRepository submissionRepository;

    public AssessmentResponseDTO createAssessment(
            AssessmentRequestDTO request,
            String createdBy) {

        Assessment assessment = new Assessment();

        assessment.setTitle(request.getTitle());
        assessment.setDescription(request.getDescription());
        assessment.setSubject(request.getSubject());
        assessment.setDepartment(request.getDepartment());
        assessment.setDurationMinutes(request.getDurationMinutes());
        assessment.setDeadline(request.getDeadline());
        assessment.setCreatedBy(createdBy);
        assessment.setPublished(false);

        List<Question> questions = mapQuestions(request);
        assessment.setQuestions(questions);
        assessment.setTotalMarks(calculateTotalMarks(questions));

        assessment.setCreatedAt(Instant.now());
        assessment.setUpdatedAt(Instant.now());

        return mapToResponse(assessmentRepository.save(assessment));
    }

    public Page<AssessmentResponseDTO> getAllAssessments(int page, int size) {

        PageRequest pageable = PageRequest.of(
                Math.max(page, 0),
                Math.min(Math.max(size, 1), 100),
                Sort.by(Sort.Direction.DESC, "createdAt")
        );

        return assessmentRepository.findAll(pageable)
                .map(this::mapToResponse);
    }

    public AssessmentResponseDTO getAssessmentById(String id) {

        Assessment assessment = findAssessment(id);

        return mapToResponse(assessment);
    }

    public AssessmentResponseDTO updateAssessment(
            String id,
            AssessmentRequestDTO request) {

        Assessment assessment = findAssessment(id);

        if (assessment.isPublished()
                || submissionRepository.existsByAssessmentId(id)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Published assessments or assessments with submissions cannot be updated"
            );
        }

        assessment.setTitle(request.getTitle());
        assessment.setDescription(request.getDescription());
        assessment.setSubject(request.getSubject());
        assessment.setDepartment(request.getDepartment());
        assessment.setDurationMinutes(request.getDurationMinutes());
        assessment.setDeadline(request.getDeadline());

        List<Question> questions = mapQuestions(request);
        assessment.setQuestions(questions);
        assessment.setTotalMarks(calculateTotalMarks(questions));
        assessment.setUpdatedAt(Instant.now());

        return mapToResponse(assessmentRepository.save(assessment));
    }

    public void deleteAssessment(String id) {

        Assessment assessment = findAssessment(id);

        if (submissionRepository.existsByAssessmentId(id)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Assessment cannot be deleted because submissions already exist"
            );
        }

        assessmentRepository.delete(assessment);
    }

    public AssessmentResponseDTO updatePublishStatus(
            String id,
            boolean published) {

        Assessment assessment = findAssessment(id);

        if (published && assessment.getDeadline() != null
                && !assessment.getDeadline().isAfter(Instant.now())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Cannot publish an assessment with a past deadline"
            );
        }

        assessment.setPublished(published);
        assessment.setUpdatedAt(Instant.now());

        return mapToResponse(assessmentRepository.save(assessment));
    }

    public Page<StudentAssessmentResponseDTO> getPublishedAssessments(
            int page,
            int size) {

        PageRequest pageable = PageRequest.of(
                Math.max(page, 0),
                Math.min(Math.max(size, 1), 100),
                Sort.by(Sort.Direction.DESC, "createdAt")
        );

        return assessmentRepository.findByPublishedTrue(pageable)
                .map(this::mapToStudentResponse);
    }

    public StudentAssessmentResponseDTO getPublishedAssessmentById(String id) {

        Assessment assessment = findAssessment(id);

        if (!assessment.isPublished()) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Published assessment not found"
            );
        }

        return mapToStudentResponse(assessment);
    }

    public SubmissionResponseDTO submitAssessment(
            String assessmentId,
            SubmissionRequestDTO request,
            String studentId,
            String studentName) {

        Assessment assessment = findAssessment(assessmentId);

        if (!assessment.isPublished()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "This assessment is not published"
            );
        }

        if (assessment.getDeadline() != null
                && Instant.now().isAfter(assessment.getDeadline())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Assessment submission deadline has passed"
            );
        }

        if (submissionRepository.existsByAssessmentIdAndStudentId(
                assessmentId, studentId)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "You have already submitted this assessment"
            );
        }

        Map<String, Integer> answers = request.getAnswers();

        if (answers.size() != assessment.getQuestions().size()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "You must answer every question"
            );
        }

        Map<String, Question> questionMap = new HashMap<>();

        for (Question question : assessment.getQuestions()) {
            questionMap.put(question.getId(), question);
        }

        int score = 0;

        for (Map.Entry<String, Integer> answer : answers.entrySet()) {

            Question question = questionMap.get(answer.getKey());

            if (question == null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Invalid question ID: " + answer.getKey()
                );
            }

            int selectedOption = answer.getValue();

            if (selectedOption < 0
                    || selectedOption >= question.getOptions().size()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Invalid option selected for question: " + question.getId()
                );
            }

            if (selectedOption == question.getCorrectOptionIndex()) {
                score += question.getMarks();
            }
        }

        Submission submission = new Submission();

        submission.setAssessmentId(assessmentId);
        submission.setStudentId(studentId);
        submission.setStudentName(studentName);
        submission.setAnswers(new HashMap<>(answers));
        submission.setScore(score);
        submission.setTotalMarks(assessment.getTotalMarks());
        submission.setSubmittedAt(Instant.now());

        return mapToSubmissionResponse(
                submissionRepository.save(submission)
        );
    }

    public SubmissionResponseDTO getMySubmission(
            String assessmentId,
            String studentId) {

        Submission submission = submissionRepository
                .findByAssessmentIdAndStudentId(assessmentId, studentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Submission not found"
                ));

        return mapToSubmissionResponse(submission);
    }

    public Page<SubmissionResponseDTO> getAssessmentSubmissions(
            String assessmentId,
            int page,
            int size) {

        findAssessment(assessmentId);

        PageRequest pageable = PageRequest.of(
                Math.max(page, 0),
                Math.min(Math.max(size, 1), 100),
                Sort.by(Sort.Direction.DESC, "submittedAt")
        );

        return submissionRepository.findByAssessmentId(assessmentId, pageable)
                .map(this::mapToSubmissionResponse);
    }

    private Assessment findAssessment(String id) {

        return assessmentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Assessment not found"
                ));
    }

    private List<Question> mapQuestions(AssessmentRequestDTO request) {

        List<Question> questions = new ArrayList<>();

        for (AssessmentRequestDTO.QuestionRequestDTO questionRequest
                : request.getQuestions()) {

            if (questionRequest.getCorrectOptionIndex()
                    >= questionRequest.getOptions().size()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Correct option index is outside the available options"
                );
            }

            Question question = new Question();

            question.setId(UUID.randomUUID().toString());
            question.setQuestionText(questionRequest.getQuestionText());
            question.setOptions(new ArrayList<>(questionRequest.getOptions()));
            question.setCorrectOptionIndex(
                    questionRequest.getCorrectOptionIndex()
            );
            question.setMarks(questionRequest.getMarks());

            questions.add(question);
        }

        return questions;
    }

    private int calculateTotalMarks(List<Question> questions) {

        return questions.stream()
                .mapToInt(Question::getMarks)
                .sum();
    }

    private AssessmentResponseDTO mapToResponse(Assessment assessment) {

        List<AssessmentResponseDTO.QuestionResponseDTO> questions =
                assessment.getQuestions().stream()
                        .map(question ->
                                AssessmentResponseDTO.QuestionResponseDTO.builder()
                                        .id(question.getId())
                                        .questionText(question.getQuestionText())
                                        .options(question.getOptions())
                                        .correctOptionIndex(question.getCorrectOptionIndex())
                                        .marks(question.getMarks())
                                        .build()
                        )
                        .toList();

        return AssessmentResponseDTO.builder()
                .id(assessment.getId())
                .title(assessment.getTitle())
                .description(assessment.getDescription())
                .subject(assessment.getSubject())
                .department(assessment.getDepartment())
                .createdBy(assessment.getCreatedBy())
                .totalMarks(assessment.getTotalMarks())
                .durationMinutes(assessment.getDurationMinutes())
                .deadline(assessment.getDeadline())
                .published(assessment.isPublished())
                .createdAt(assessment.getCreatedAt())
                .updatedAt(assessment.getUpdatedAt())
                .questions(questions)
                .build();
    }

    private StudentAssessmentResponseDTO mapToStudentResponse(
            Assessment assessment) {

        List<StudentAssessmentResponseDTO.QuestionResponseDTO> questions =
                assessment.getQuestions().stream()
                        .map(question ->
                                StudentAssessmentResponseDTO.QuestionResponseDTO.builder()
                                        .id(question.getId())
                                        .questionText(question.getQuestionText())
                                        .options(question.getOptions())
                                        .marks(question.getMarks())
                                        .build()
                        )
                        .toList();

        return StudentAssessmentResponseDTO.builder()
                .id(assessment.getId())
                .title(assessment.getTitle())
                .description(assessment.getDescription())
                .subject(assessment.getSubject())
                .department(assessment.getDepartment())
                .totalMarks(assessment.getTotalMarks())
                .durationMinutes(assessment.getDurationMinutes())
                .deadline(assessment.getDeadline())
                .questions(questions)
                .build();
    }

    private SubmissionResponseDTO mapToSubmissionResponse(
            Submission submission) {

        return SubmissionResponseDTO.builder()
                .id(submission.getId())
                .assessmentId(submission.getAssessmentId())
                .studentId(submission.getStudentId())
                .studentName(submission.getStudentName())
                .score(submission.getScore())
                .totalMarks(submission.getTotalMarks())
                .submittedAt(submission.getSubmittedAt())
                .build();
    }
}