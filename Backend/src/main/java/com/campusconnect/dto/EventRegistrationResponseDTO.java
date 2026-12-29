package com.campusconnect.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.Instant;

@Getter
@Builder
public class EventRegistrationResponseDTO {

    private String id;
    private String eventId;
    private String eventTitle;

    private String studentId;
    private String studentName;
    private String studentEmail;

    private boolean attended;

    private Instant registeredAt;
    private Instant cancelledAt;
}