package com.campusconnect.controller;

import com.campusconnect.dto.AdminDashboardResponseDTO;
import com.campusconnect.dto.AdminUserResponseDTO;
import com.campusconnect.dto.UpdateUserRoleRequestDTO;
import com.campusconnect.dto.UpdateUserStatusRequestDTO;
import com.campusconnect.service.AdminDashboardService;
import com.campusconnect.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final UserService userService;
    private final AdminDashboardService dashboardService;

    @GetMapping("/users")
    public ResponseEntity<Page<AdminUserResponseDTO>> getAllUsers(
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        return ResponseEntity.ok(
                userService.getAllUsers(keyword, page, size)
        );
    }

    @PatchMapping("/users/{userId}/role")
    public ResponseEntity<AdminUserResponseDTO> updateUserRole(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable String userId,
            @Valid @RequestBody UpdateUserRoleRequestDTO request
    ) {
        return ResponseEntity.ok(
                userService.updateUserRole(
                        jwt.getClaimAsString("userId"),
                        userId,
                        request
                )
        );
    }

    @PatchMapping("/users/{userId}/status")
    public ResponseEntity<AdminUserResponseDTO> updateUserStatus(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable String userId,
            @RequestBody UpdateUserStatusRequestDTO request
    ) {
        return ResponseEntity.ok(
                userService.updateUserStatus(
                        jwt.getClaimAsString("userId"),
                        userId,
                        request
                )
        );
    }

    @GetMapping("/dashboard")
    public ResponseEntity<AdminDashboardResponseDTO> getDashboard() {
        return ResponseEntity.ok(dashboardService.getDashboardStats());
    }
}