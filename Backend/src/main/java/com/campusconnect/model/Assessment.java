package com.campusconnect.model;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@Document(collection = "assessments")
public class Assessment {

    @Id
    private String id;

    private String title;
    private String description;
    private String subject;
    private String department;

    private String createdBy;

    private List<Question> questions;

    private int totalMarks;
    private int durationMinutes;

    private Instant deadline;
    private boolean published;

    private Instant createdAt;
    private Instant updatedAt;
}