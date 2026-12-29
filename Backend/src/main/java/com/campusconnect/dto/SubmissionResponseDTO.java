package com.campusconnect.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.Instant;

@Getter
@Builder
public class SubmissionResponseDTO {

    private String id;
    private String assessmentId;
    private String studentId;
    private String studentName;
    private int score;
    private int totalMarks;
    private Instant submittedAt;
}