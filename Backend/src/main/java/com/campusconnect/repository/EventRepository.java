package com.campusconnect.repository;

import com.campusconnect.model.CampusEvent;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface EventRepository extends MongoRepository<CampusEvent, String> {

    Page<CampusEvent> findByPublishedTrueAndCancelledFalse(Pageable pageable);
}