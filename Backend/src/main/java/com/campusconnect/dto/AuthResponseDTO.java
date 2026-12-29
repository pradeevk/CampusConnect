
package com.campusconnect.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class AuthResponseDTO {

    private String accessToken;
    private String tokenType;
    private long expiresIn;
    private String userId;
    private String name;
    private String email;
    private String role;
}
