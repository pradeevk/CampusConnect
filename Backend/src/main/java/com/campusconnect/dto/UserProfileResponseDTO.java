package com.campusconnect.dto;

import com.campusconnect.model.Role;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class UserProfileResponseDTO {

    private String id;
    private String name;
    private String email;
    private Role role;
    private boolean enabled;
}