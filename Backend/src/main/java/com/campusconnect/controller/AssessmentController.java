package com.campusconnect.controller;

import com.campusconnect.dto.AssessmentRequestDTO;
import com.campusconnect.dto.AssessmentResponseDTO;
import com.campusconnect.dto.StudentAssessmentResponseDTO;
import com.campusconnect.dto.SubmissionRequestDTO;
import com.campusconnect.dto.SubmissionResponseDTO;
import com.campusconnect.service.AssessmentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/assessments")
@RequiredArgsConstructor
public class AssessmentController {

    private final AssessmentService assessmentService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    public AssessmentResponseDTO createAssessment(
            @Valid @RequestBody AssessmentRequestDTO request,
            @AuthenticationPrincipal Jwt jwt) {

        return assessmentService.createAssessment(
                request,
                jwt.getSubject()
        );
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    public Page<AssessmentResponseDTO> getAllAssessments(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return assessmentService.getAllAssessments(page, size);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    public AssessmentResponseDTO getAssessmentById(
            @PathVariable String id) {

        return assessmentService.getAssessmentById(id);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    public AssessmentResponseDTO updateAssessment(
            @PathVariable String id,
            @Valid @RequestBody AssessmentRequestDTO request) {

        return assessmentService.updateAssessment(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    public void deleteAssessment(@PathVariable String id) {

        assessmentService.deleteAssessment(id);
    }

    @PatchMapping("/{id}/publish")
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    public AssessmentResponseDTO updatePublishStatus(
            @PathVariable String id,
            @RequestParam boolean published) {

        return assessmentService.updatePublishStatus(id, published);
    }

    @GetMapping("/published")
    @PreAuthorize("hasRole('STUDENT')")
    public Page<StudentAssessmentResponseDTO> getPublishedAssessments(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return assessmentService.getPublishedAssessments(page, size);
    }

    @GetMapping("/published/{id}")
    @PreAuthorize("hasRole('STUDENT')")
    public StudentAssessmentResponseDTO getPublishedAssessmentById(
            @PathVariable String id) {

        return assessmentService.getPublishedAssessmentById(id);
    }

    @PostMapping("/{id}/submissions")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('STUDENT')")
    public SubmissionResponseDTO submitAssessment(
            @PathVariable String id,
            @Valid @RequestBody SubmissionRequestDTO request,
            @AuthenticationPrincipal Jwt jwt) {

        return assessmentService.submitAssessment(
                id,
                request,
                jwt.getClaimAsString("userId"),
                jwt.getClaimAsString("name")
        );
    }

    @GetMapping("/{id}/submissions/me")
    @PreAuthorize("hasRole('STUDENT')")
    public SubmissionResponseDTO getMySubmission(
            @PathVariable String id,
            @AuthenticationPrincipal Jwt jwt) {

        return assessmentService.getMySubmission(
                id,
                jwt.getClaimAsString("userId")
        );
    }

    @GetMapping("/{id}/submissions")
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    public Page<SubmissionResponseDTO> getAssessmentSubmissions(
            @PathVariable String id,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return assessmentService.getAssessmentSubmissions(id, page, size);
    }
}