package com.campusconnect.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.Instant;
import java.util.List;

@Getter
@Builder
public class StudentAssessmentResponseDTO {

    private String id;
    private String title;
    private String description;
    private String subject;
    private String department;
    private int totalMarks;
    private int durationMinutes;
    private Instant deadline;
    private List<QuestionResponseDTO> questions;

    @Getter
    @Builder
    public static class QuestionResponseDTO {

        private String id;
        private String questionText;
        private List<String> options;
        private int marks;
    }
}