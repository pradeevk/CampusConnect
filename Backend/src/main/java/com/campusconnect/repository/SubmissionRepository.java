package com.campusconnect.repository;

import com.campusconnect.model.Submission;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface SubmissionRepository extends MongoRepository<Submission, String> {

    boolean existsByAssessmentIdAndStudentId(String assessmentId, String studentId);

    boolean existsByAssessmentId(String assessmentId);

    Optional<Submission> findByAssessmentIdAndStudentId(
            String assessmentId,
            String studentId
    );

    Page<Submission> findByAssessmentId(
            String assessmentId,
            Pageable pageable
    );
}