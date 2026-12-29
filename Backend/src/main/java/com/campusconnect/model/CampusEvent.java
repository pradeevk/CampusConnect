package com.campusconnect.model;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Getter
@Setter
@NoArgsConstructor
@Document(collection = "events")
public class CampusEvent {

    @Id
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

    private String createdBy;
    private String createdByName;

    private boolean published;
    private boolean cancelled;

    private Instant createdAt;
    private Instant updatedAt;
}