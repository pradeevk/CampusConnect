package com.campusconnect.dto;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
@NoArgsConstructor
public class EventRequestDTO {

    @NotBlank
    @Size(max = 150)
    private String title;

    @NotBlank
    @Size(max = 2000)
    private String description;

    @NotBlank
    private String category;

    @NotBlank
    private String department;

    @NotBlank
    private String venue;

    @NotNull
    @Future
    private Instant startAt;

    @NotNull
    @Future
    private Instant endAt;

    @NotNull
    @Future
    private Instant registrationDeadline;

    @Min(1)
    private int capacity;
}