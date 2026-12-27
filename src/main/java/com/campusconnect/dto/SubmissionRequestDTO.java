package com.campusconnect.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.Map;

@Getter
@Setter
@NoArgsConstructor
public class SubmissionRequestDTO {

    @NotEmpty
    private Map<String, @NotNull @Min(0) Integer> answers;
}