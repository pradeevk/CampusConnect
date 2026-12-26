package com.campusconnect.controller;

import com.campusconnect.dto.ChangePasswordRequestDTO;
import com.campusconnect.dto.UpdateProfileRequestDTO;
import com.campusconnect.dto.UserProfileResponseDTO;
import com.campusconnect.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/me")
    public ResponseEntity<UserProfileResponseDTO> getMyProfile(
            @AuthenticationPrincipal Jwt jwt
    ) {
        return ResponseEntity.ok(
                userService.getMyProfile(jwt.getClaimAsString("userId"))
        );
    }

    @PutMapping("/me")
    public ResponseEntity<UserProfileResponseDTO> updateMyProfile(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody UpdateProfileRequestDTO request
    ) {
        return ResponseEntity.ok(
                userService.updateMyProfile(
                        jwt.getClaimAsString("userId"),
                        request
                )
        );
    }

    @PatchMapping("/me/password")
    public ResponseEntity<Map<String, String>> changePassword(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody ChangePasswordRequestDTO request
    ) {
        userService.changePassword(
                jwt.getClaimAsString("userId"),
                request
        );

        return ResponseEntity.ok(
                Map.of("message", "Password changed successfully")
        );
    }
}