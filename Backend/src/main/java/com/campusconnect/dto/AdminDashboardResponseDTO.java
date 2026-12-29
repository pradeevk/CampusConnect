package com.campusconnect.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class AdminDashboardResponseDTO {

    private long totalUsers;
    private long totalStudents;
    private long totalFaculty;
    private long totalAdmins;
    private long activeUsers;
    private long disabledUsers;
    private long totalAssessments;
    private long totalEvents;
    private long totalResources;
}