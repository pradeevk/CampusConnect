package com.campusconnect.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.Instant;

@Getter
@Builder
public class ResourceResponseDTO {

    private String id;
    private String title;
    private String description;
    private String subject;
    private String department;
    private String category;
    private String originalFileName;
    private String contentType;
    private long fileSize;
    private String uploadedBy;
    private String uploadedByName;
    private Instant createdAt;
    private Instant updatedAt;
}