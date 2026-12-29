package com.campusconnect.repository;

import com.campusconnect.model.Assessment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface AssessmentRepository extends MongoRepository<Assessment, String> {

    Page<Assessment> findByPublishedTrue(Pageable pageable);
}