package com.campusconnect.dto;

import com.campusconnect.model.Role;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateUserRoleRequestDTO {

    @NotNull(message = "Role is required")
    private Role role;
}