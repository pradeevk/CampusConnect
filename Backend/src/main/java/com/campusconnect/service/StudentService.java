package com.campusconnect.service;

import com.campusconnect.dto.StudentRequestDTO;
import com.campusconnect.dto.StudentResponseDTO;
import com.campusconnect.exception.DuplicateEmailException;
import com.campusconnect.exception.StudentNotFoundException;
import com.campusconnect.model.Student;
import com.campusconnect.repository.StudentRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.dao.DuplicateKeyException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class StudentService {

    private final StudentRepository studentRepository;

    public StudentResponseDTO createStudent(StudentRequestDTO request) {

        checkDuplicateEmail(request.getEmail());

        Student student = new Student();
        student.setName(request.getName());
        student.setEmail(request.getEmail());
        student.setDepartment(request.getDepartment());

        return saveStudent(student);
    }

    public Page<StudentResponseDTO> getAllStudents(
            String keyword,
            Pageable pageable) {

        Page<Student> students;

        if (keyword == null || keyword.isBlank()) {
            students = studentRepository.findAll(pageable);
        } else {
            String search = keyword.trim();

            students = studentRepository
                    .findByNameContainingIgnoreCaseOrEmailContainingIgnoreCaseOrDepartmentContainingIgnoreCase(
                            search, search, search, pageable
                    );
        }

        return students.map(this::mapToResponse);
    }

    public StudentResponseDTO getStudentById(String id) {

        return mapToResponse(findStudent(id));
    }

    public StudentResponseDTO updateStudent(
            String id,
            StudentRequestDTO request) {

        Student student = findStudent(id);

        studentRepository.findByEmailIgnoreCase(request.getEmail())
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> {
                    throw new DuplicateEmailException(
                            "Email already registered: " + request.getEmail()
                    );
                });

        student.setName(request.getName());
        student.setEmail(request.getEmail());
        student.setDepartment(request.getDepartment());

        return saveStudent(student);
    }

    public void deleteStudent(String id) {

        Student student = findStudent(id);

        studentRepository.delete(student);
    }

    private Student findStudent(String id) {

        return studentRepository.findById(id)
                .orElseThrow(() ->
                        new StudentNotFoundException(
                                "Student not found with ID: " + id
                        )
                );
    }

    private void checkDuplicateEmail(String email) {

        if (studentRepository.findByEmailIgnoreCase(email).isPresent()) {
            throw new DuplicateEmailException(
                    "Email already registered: " + email
            );
        }
    }

    private StudentResponseDTO saveStudent(Student student) {

        try {
            return mapToResponse(studentRepository.save(student));
        } catch (DuplicateKeyException exception) {
            throw new DuplicateEmailException(
                    "Email already registered: " + student.getEmail()
            );
        }
    }

    private StudentResponseDTO mapToResponse(Student student) {

        return StudentResponseDTO.builder()
                .id(student.getId())
                .name(student.getName())
                .email(student.getEmail())
                .department(student.getDepartment())
                .build();
    }
}