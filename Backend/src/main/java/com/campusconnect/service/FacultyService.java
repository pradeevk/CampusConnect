
package com.campusconnect.service;

import com.campusconnect.dto.FacultyRequestDTO;
import com.campusconnect.dto.FacultyResponseDTO;
import com.campusconnect.exception.DuplicateFacultyException;
import com.campusconnect.exception.FacultyNotFoundException;
import com.campusconnect.model.Faculty;
import com.campusconnect.repository.FacultyRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.dao.DuplicateKeyException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.Locale;

@Service
@RequiredArgsConstructor
public class FacultyService {

    private final FacultyRepository facultyRepository;

    public FacultyResponseDTO createFaculty(FacultyRequestDTO request) {

        String email = normalize(request.getEmail());
        String employeeId = normalize(request.getEmployeeId());

        if (facultyRepository.existsByEmail(email)) {
            throw new DuplicateFacultyException("Email already exists");
        }

        if (facultyRepository.existsByEmployeeId(employeeId)) {
            throw new DuplicateFacultyException("Employee ID already exists");
        }

        Faculty faculty = new Faculty();

        faculty.setEmployeeId(employeeId);
        faculty.setName(request.getName().trim());
        faculty.setEmail(email);
        faculty.setDepartment(request.getDepartment().trim());
        faculty.setDesignation(request.getDesignation().trim());

        try {
            return mapToResponse(facultyRepository.save(faculty));
        } catch (DuplicateKeyException exception) {
            throw new DuplicateFacultyException(
                    "Email or employee ID already exists"
            );
        }
    }

    public Page<FacultyResponseDTO> getAllFaculty(
            String keyword,
            Pageable pageable) {

        Page<Faculty> faculties;

        if (keyword == null || keyword.isBlank()) {
            faculties = facultyRepository.findAll(pageable);
        } else {
            String search = keyword.trim();

            faculties = facultyRepository
                    .findByNameContainingIgnoreCaseOrEmailContainingIgnoreCaseOrDepartmentContainingIgnoreCaseOrDesignationContainingIgnoreCase(
                            search, search, search, search, pageable
                    );
        }

        return faculties.map(this::mapToResponse);
    }

    public FacultyResponseDTO getFacultyById(String id) {

        Faculty faculty = findFaculty(id);

        return mapToResponse(faculty);
    }

    public FacultyResponseDTO updateFaculty(
            String id,
            FacultyRequestDTO request) {

        Faculty faculty = findFaculty(id);

        String email = normalize(request.getEmail());
        String employeeId = normalize(request.getEmployeeId());

        if (!faculty.getEmail().equals(email)
                && facultyRepository.existsByEmail(email)) {
            throw new DuplicateFacultyException("Email already exists");
        }

        if (!faculty.getEmployeeId().equals(employeeId)
                && facultyRepository.existsByEmployeeId(employeeId)) {
            throw new DuplicateFacultyException("Employee ID already exists");
        }

        faculty.setEmployeeId(employeeId);
        faculty.setName(request.getName().trim());
        faculty.setEmail(email);
        faculty.setDepartment(request.getDepartment().trim());
        faculty.setDesignation(request.getDesignation().trim());

        try {
            return mapToResponse(facultyRepository.save(faculty));
        } catch (DuplicateKeyException exception) {
            throw new DuplicateFacultyException(
                    "Email or employee ID already exists"
            );
        }
    }

    public void deleteFaculty(String id) {

        Faculty faculty = findFaculty(id);

        facultyRepository.delete(faculty);
    }

    private Faculty findFaculty(String id) {

        return facultyRepository.findById(id)
                .orElseThrow(() ->
                        new FacultyNotFoundException(
                                "Faculty not found with ID: " + id
                        ));
    }

    private String normalize(String value) {
        return value.trim().toLowerCase(Locale.ROOT);
    }

    private FacultyResponseDTO mapToResponse(Faculty faculty) {

        return FacultyResponseDTO.builder()
                .id(faculty.getId())
                .employeeId(faculty.getEmployeeId())
                .name(faculty.getName())
                .email(faculty.getEmail())
                .department(faculty.getDepartment())
                .designation(faculty.getDesignation())
                .build();
    }
}
