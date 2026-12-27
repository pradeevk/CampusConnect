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
@Document(collection = "learning_resources")
public class LearningResource {

    @Id
    private String id;

    private String title;
    private String description;
    private String subject;
    private String department;
    private String category;

    private String originalFileName;
    private String storageFileName;
    private String contentType;
    private long fileSize;

    private String uploadedBy;
    private String uploadedByName;

    private Instant createdAt;
    private Instant updatedAt;
}