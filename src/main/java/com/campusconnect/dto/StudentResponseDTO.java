package com.campusconnect.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class StudentResponseDTO {

    private String id;
    private String name;
    private String email;
    private String department;
}