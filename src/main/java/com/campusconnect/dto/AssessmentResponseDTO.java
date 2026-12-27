package com.campusconnect.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.Instant;
import java.util.List;

@Getter
@Builder
public class AssessmentResponseDTO {

    private String id;
    private String title;
    private String description;
    private String subject;
    private String department;
    private String createdBy;
    private int totalMarks;
    private int durationMinutes;
    private Instant deadline;
    private boolean published;
    private Instant createdAt;
    private Instant updatedAt;
    private List<QuestionResponseDTO> questions;

    @Getter
    @Builder
    public static class QuestionResponseDTO {

        private String id;
        private String questionText;
        private List<String> options;
        private int correctOptionIndex;
        private int marks;
    }
}