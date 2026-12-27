
package com.campusconnect.controller;

import com.campusconnect.dto.FacultyRequestDTO;
import com.campusconnect.dto.FacultyResponseDTO;
import com.campusconnect.exception.InvalidRequestException;
import com.campusconnect.service.FacultyService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Set;

@RestController
@RequestMapping("/api/faculty")
@RequiredArgsConstructor
public class FacultyController {

    private final FacultyService facultyService;

    private static final Set<String> SORT_FIELDS =
            Set.of("name", "email", "employeeId", "department", "designation");

    @PostMapping
    public ResponseEntity<FacultyResponseDTO> createFaculty(
            @Valid @RequestBody FacultyRequestDTO request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(facultyService.createFaculty(request));
    }

    @GetMapping
    public ResponseEntity<Page<FacultyResponseDTO>> getAllFaculty(
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "name") String sortBy,
            @RequestParam(defaultValue = "asc") String direction) {

        if (page < 0) {
            throw new InvalidRequestException("Page cannot be negative");
        }

        if (size < 1 || size > 100) {
            throw new InvalidRequestException(
                    "Page size must be between 1 and 100"
            );
        }

        if (!SORT_FIELDS.contains(sortBy)) {
            throw new InvalidRequestException("Invalid sort field");
        }

        Sort.Direction sortDirection;

        try {
            sortDirection = Sort.Direction.fromString(direction);
        } catch (IllegalArgumentException exception) {
            throw new InvalidRequestException(
                    "Direction must be either asc or desc"
            );
        }

        Pageable pageable = PageRequest.of(
                page,
                size,
                Sort.by(sortDirection, sortBy)
        );

        return ResponseEntity.ok(
                facultyService.getAllFaculty(keyword, pageable)
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<FacultyResponseDTO> getFacultyById(
            @PathVariable String id) {

        return ResponseEntity.ok(
                facultyService.getFacultyById(id)
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<FacultyResponseDTO> updateFaculty(
            @PathVariable String id,
            @Valid @RequestBody FacultyRequestDTO request) {

        return ResponseEntity.ok(
                facultyService.updateFaculty(id, request)
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteFaculty(
            @PathVariable String id) {

        facultyService.deleteFaculty(id);

        return ResponseEntity.noContent().build();
    }
}
