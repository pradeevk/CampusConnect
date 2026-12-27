
package com.campusconnect.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class FacultyResponseDTO {

    private String id;
    private String employeeId;
    private String name;
    private String email;
    private String department;
    private String designation;
}
