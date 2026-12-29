package com.campusconnect.service;

import com.campusconnect.dto.AdminUserResponseDTO;
import com.campusconnect.dto.ChangePasswordRequestDTO;
import com.campusconnect.dto.UpdateProfileRequestDTO;
import com.campusconnect.dto.UpdateUserRoleRequestDTO;
import com.campusconnect.dto.UpdateUserStatusRequestDTO;
import com.campusconnect.dto.UserProfileResponseDTO;
import com.campusconnect.model.Role;
import com.campusconnect.model.User;
import com.campusconnect.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.Locale;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserProfileResponseDTO getMyProfile(String userId) {
        User user = findUser(userId);
        return mapToProfileResponse(user);
    }

    public UserProfileResponseDTO updateMyProfile(
            String userId,
            UpdateProfileRequestDTO request
    ) {
        User user = findUser(userId);

        String email = request.getEmail().trim().toLowerCase(Locale.ROOT);

        if (!user.getEmail().equals(email) && userRepository.existsByEmail(email)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Email is already registered"
            );
        }

        user.setName(request.getName().trim());
        user.setEmail(email);

        return mapToProfileResponse(userRepository.save(user));
    }

    public void changePassword(
            String userId,
            ChangePasswordRequestDTO request
    ) {
        User user = findUser(userId);

        if (!passwordEncoder.matches(
                request.getCurrentPassword(),
                user.getPassword()
        )) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Current password is incorrect"
            );
        }

        if (passwordEncoder.matches(
                request.getNewPassword(),
                user.getPassword()
        )) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "New password must be different from current password"
            );
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
    }

    public Page<AdminUserResponseDTO> getAllUsers(
            String keyword,
            int page,
            int size
    ) {
        validatePagination(page, size);

        Pageable pageable = PageRequest.of(page, size);

        Page<User> users;

        if (keyword == null || keyword.isBlank()) {
            users = userRepository.findAll(pageable);
        } else {
            String search = keyword.trim();
            users = userRepository
                    .findByNameContainingIgnoreCaseOrEmailContainingIgnoreCase(
                            search,
                            search,
                            pageable
                    );
        }

        return users.map(this::mapToAdminResponse);
    }

    public AdminUserResponseDTO updateUserRole(
            String adminId,
            String targetUserId,
            UpdateUserRoleRequestDTO request
    ) {
        if (adminId.equals(targetUserId)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "You cannot change your own role"
            );
        }

        User user = findUser(targetUserId);
        Role newRole = request.getRole();

        if (user.getRole() == Role.ADMIN
                && newRole != Role.ADMIN
                && userRepository.countByRoleAndEnabled(Role.ADMIN, true) <= 1) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cannot remove the last active administrator"
            );
        }

        user.setRole(newRole);

        return mapToAdminResponse(userRepository.save(user));
    }

    public AdminUserResponseDTO updateUserStatus(
            String adminId,
            String targetUserId,
            UpdateUserStatusRequestDTO request
    ) {
        if (adminId.equals(targetUserId)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "You cannot change your own account status"
            );
        }

        User user = findUser(targetUserId);

        if (user.getRole() == Role.ADMIN
                && user.isEnabled()
                && !request.isEnabled()
                && userRepository.countByRoleAndEnabled(Role.ADMIN, true) <= 1) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cannot disable the last active administrator"
            );
        }

        user.setEnabled(request.isEnabled());

        return mapToAdminResponse(userRepository.save(user));
    }

    private User findUser(String userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));
    }

    private UserProfileResponseDTO mapToProfileResponse(User user) {
        return UserProfileResponseDTO.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .enabled(user.isEnabled())
                .build();
    }

    private AdminUserResponseDTO mapToAdminResponse(User user) {
        return AdminUserResponseDTO.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .enabled(user.isEnabled())
                .build();
    }

    private void validatePagination(int page, int size) {
        if (page < 0 || size < 1 || size > 100) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid pagination values"
            );
        }
    }
}