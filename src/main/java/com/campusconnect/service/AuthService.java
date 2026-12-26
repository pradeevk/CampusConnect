
package com.campusconnect.service;

import com.campusconnect.dto.AuthResponseDTO;
import com.campusconnect.dto.LoginRequestDTO;
import com.campusconnect.dto.RegisterRequestDTO;

import com.campusconnect.exception.DuplicateUserException;
import com.campusconnect.exception.InvalidCredentialsException;

import com.campusconnect.model.Role;
import com.campusconnect.model.User;

import com.campusconnect.repository.UserRepository;
import com.campusconnect.security.JwtService;

import lombok.RequiredArgsConstructor;

import org.springframework.dao.DuplicateKeyException;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Locale;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthResponseDTO register(RegisterRequestDTO request) {

        String email = normalizeEmail(request.getEmail());

        if (userRepository.existsByEmail(email)) {
            throw new DuplicateUserException("Email is already registered");
        }

        User user = new User();

        user.setName(request.getName().trim());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(Role.STUDENT);
        user.setEnabled(true);

        try {
            User savedUser = userRepository.save(user);

            return buildAuthResponse(savedUser);

        } catch (DuplicateKeyException exception) {
            throw new DuplicateUserException(
                    "Email is already registered"
            );
        }
    }

    public AuthResponseDTO login(LoginRequestDTO request) {

        String email = normalizeEmail(request.getEmail());

        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            email,
                            request.getPassword()
                    )
            );
        } catch (AuthenticationException exception) {
            throw new InvalidCredentialsException(
                    "Invalid email or password"
            );
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new InvalidCredentialsException(
                                "Invalid email or password"
                        ));

        return buildAuthResponse(user);
    }

    private AuthResponseDTO buildAuthResponse(User user) {

        String token = jwtService.generateToken(user);

        return AuthResponseDTO.builder()
                .accessToken(token)
                .tokenType("Bearer")
                .expiresIn(jwtService.getExpiration())
                .userId(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole().name())
                .build();
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
