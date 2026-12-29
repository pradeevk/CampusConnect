package com.campusconnect.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.Instant;

@Getter
@Builder
public class EventResponseDTO {

    private String id;
    private String title;
    private String description;
    private String category;
    private String department;
    private String venue;

    private Instant startAt;
    private Instant endAt;
    private Instant registrationDeadline;

    private int capacity;
    private int registeredCount;
    private int availableSeats;

    private String createdBy;
    private String createdByName;

    private boolean published;
    private boolean cancelled;

    private Instant createdAt;
    private Instant updatedAt;
}