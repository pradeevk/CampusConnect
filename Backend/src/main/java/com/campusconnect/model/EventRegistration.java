package com.campusconnect.model;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Getter
@Setter
@NoArgsConstructor
@Document(collection = "event_registrations")
@CompoundIndex(
        name = "event_student_unique",
        def = "{'eventId': 1, 'studentId': 1}",
        unique = true
)
public class EventRegistration {

    @Id
    private String id;

    private String eventId;
    private String eventTitle;

    private String studentId;
    private String studentName;
    private String studentEmail;

    private boolean attended;

    private Instant registeredAt;
    private Instant cancelledAt;
}