package com.campusconnect.service;

import com.campusconnect.dto.AdminDashboardResponseDTO;
import com.campusconnect.model.Role;
import com.campusconnect.repository.AssessmentRepository;
import com.campusconnect.repository.EventRepository;
import com.campusconnect.repository.LearningResourceRepository;
import com.campusconnect.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AdminDashboardService {

    private final UserRepository userRepository;
    private final AssessmentRepository assessmentRepository;
    private final EventRepository eventRepository;
    private final LearningResourceRepository resourceRepository;

    public AdminDashboardResponseDTO getDashboardStats() {
        return AdminDashboardResponseDTO.builder()
                .totalUsers(userRepository.count())
                .totalStudents(userRepository.countByRole(Role.STUDENT))
                .totalFaculty(userRepository.countByRole(Role.FACULTY))
                .totalAdmins(userRepository.countByRole(Role.ADMIN))
                .activeUsers(userRepository.countByEnabled(true))
                .disabledUsers(userRepository.countByEnabled(false))
                .totalAssessments(assessmentRepository.count())
                .totalEvents(eventRepository.count())
                .totalResources(resourceRepository.count())
                .build();
    }
}