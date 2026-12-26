package com.campusconnect.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
public class AssessmentRequestDTO {

    @NotBlank
    private String title;

    @NotBlank
    private String description;

    @NotBlank
    private String subject;

    @NotBlank
    private String department;

    @Min(1)
    @Max(600)
    private int durationMinutes;

    @Future
    private Instant deadline;

    @NotEmpty
    @Valid
    private List<QuestionRequestDTO> questions;

    @Getter
    @Setter
    @NoArgsConstructor
    public static class QuestionRequestDTO {

        @NotBlank
        private String questionText;

        @NotEmpty
        @Size(min = 2)
        private List<@NotBlank String> options;

        @Min(0)
        private int correctOptionIndex;

        @Min(1)
        private int marks;
    }
}