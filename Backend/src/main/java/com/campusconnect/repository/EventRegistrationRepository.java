package com.campusconnect.repository;

import com.campusconnect.model.EventRegistration;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface EventRegistrationRepository
        extends MongoRepository<EventRegistration, String> {

    boolean existsByEventIdAndStudentIdAndCancelledAtIsNull(
            String eventId,
            String studentId
    );

    Optional<EventRegistration> findByEventIdAndStudentIdAndCancelledAtIsNull(
            String eventId,
            String studentId
    );

    List<EventRegistration> findByEventIdAndCancelledAtIsNull(String eventId);

    Page<EventRegistration> findByEventIdAndCancelledAtIsNull(
            String eventId,
            Pageable pageable
    );

    Page<EventRegistration> findByStudentIdAndCancelledAtIsNull(
            String studentId,
            Pageable pageable
    );

    Optional<EventRegistration> findByEventIdAndStudentId(
            String eventId,
            String studentId
    );

    long countByEventIdAndCancelledAtIsNull(String eventId);
}