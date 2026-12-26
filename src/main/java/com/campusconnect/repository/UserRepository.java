package com.campusconnect.repository;

import com.campusconnect.model.Role;
import com.campusconnect.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface UserRepository extends MongoRepository<User, String> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    Page<User> findByNameContainingIgnoreCaseOrEmailContainingIgnoreCase(
            String name,
            String email,
            Pageable pageable
    );

    long countByRole(Role role);

    long countByEnabled(boolean enabled);

    long countByRoleAndEnabled(Role role, boolean enabled);
}