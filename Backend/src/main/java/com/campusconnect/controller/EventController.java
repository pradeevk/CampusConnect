package com.campusconnect.controller;

import com.campusconnect.dto.EventRegistrationResponseDTO;
import com.campusconnect.dto.EventRequestDTO;
import com.campusconnect.dto.EventResponseDTO;
import com.campusconnect.service.EventService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/events")
@RequiredArgsConstructor
public class EventController {

    private final EventService eventService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    public EventResponseDTO createEvent(
            @Valid @RequestBody EventRequestDTO request,
            @AuthenticationPrincipal Jwt jwt) {

        return eventService.createEvent(
                request,
                jwt.getClaimAsString("userId"),
                jwt.getClaimAsString("name")
        );
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    public Page<EventResponseDTO> getAllEvents(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return eventService.getAllEvents(page, size);
    }

    @GetMapping("/published")
    @PreAuthorize("isAuthenticated()")
    public Page<EventResponseDTO> getPublishedEvents(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return eventService.getPublishedEvents(page, size);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    public EventResponseDTO getEventById(@PathVariable String id) {
        return eventService.getEventById(id);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    public EventResponseDTO updateEvent(
            @PathVariable String id,
            @Valid @RequestBody EventRequestDTO request,
            @AuthenticationPrincipal Jwt jwt) {

        return eventService.updateEvent(
                id,
                request,
                jwt.getClaimAsString("userId"),
                jwt.getClaimAsStringList("authorities").contains("ROLE_ADMIN")
        );
    }

    @PatchMapping("/{id}/publish")
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    public EventResponseDTO publishEvent(
            @PathVariable String id,
            @RequestParam boolean published,
            @AuthenticationPrincipal Jwt jwt) {

        return eventService.updatePublishStatus(
                id,
                published,
                jwt.getClaimAsString("userId"),
                jwt.getClaimAsStringList("authorities").contains("ROLE_ADMIN")
        );
    }

    @PatchMapping("/{id}/cancel")
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    public EventResponseDTO cancelEvent(
            @PathVariable String id,
            @AuthenticationPrincipal Jwt jwt) {

        return eventService.cancelEvent(
                id,
                jwt.getClaimAsString("userId"),
                jwt.getClaimAsStringList("authorities").contains("ROLE_ADMIN")
        );
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    public void deleteEvent(
            @PathVariable String id,
            @AuthenticationPrincipal Jwt jwt) {

        eventService.deleteEvent(
                id,
                jwt.getClaimAsString("userId"),
                jwt.getClaimAsStringList("authorities").contains("ROLE_ADMIN")
        );
    }

    @PostMapping("/{id}/register")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('STUDENT')")
    public EventRegistrationResponseDTO registerForEvent(
            @PathVariable String id,
            @AuthenticationPrincipal Jwt jwt) {

        return eventService.registerForEvent(
                id,
                jwt.getClaimAsString("userId"),
                jwt.getClaimAsString("name"),
                jwt.getSubject()
        );
    }

    @DeleteMapping("/{id}/register")
    @PreAuthorize("hasRole('STUDENT')")
    public EventRegistrationResponseDTO cancelRegistration(
            @PathVariable String id,
            @AuthenticationPrincipal Jwt jwt) {

        return eventService.cancelRegistration(
                id,
                jwt.getClaimAsString("userId")
        );
    }

    @GetMapping("/my-registrations")
    @PreAuthorize("hasRole('STUDENT')")
    public Page<EventRegistrationResponseDTO> getMyRegistrations(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return eventService.getMyRegistrations(
                jwt.getClaimAsString("userId"),
                page,
                size
        );
    }

    @GetMapping("/{id}/participants")
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    public Page<EventRegistrationResponseDTO> getParticipants(
            @PathVariable String id,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return eventService.getEventParticipants(id, page, size);
    }

    @PatchMapping("/{eventId}/participants/{registrationId}/attendance")
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    public EventRegistrationResponseDTO markAttendance(
            @PathVariable String eventId,
            @PathVariable String registrationId,
            @RequestParam boolean attended) {

        return eventService.markAttendance(
                eventId,
                registrationId,
                attended
        );
    }
}