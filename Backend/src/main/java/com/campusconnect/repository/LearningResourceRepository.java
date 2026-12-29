package com.campusconnect.repository;

import com.campusconnect.model.LearningResource;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface LearningResourceRepository
        extends MongoRepository<LearningResource, String> {
}