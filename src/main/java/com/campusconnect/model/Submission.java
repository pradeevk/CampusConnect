package com.campusconnect.model;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.Map;

@Getter
@Setter
@NoArgsConstructor
@Document(collection = "submissions")
@CompoundIndex(
        name = "assessment_student_unique",
        def = "{'assessmentId': 1, 'studentId': 1}",
        unique = true
)
public class Submission {

    @Id
    private String id;

    private String assessmentId;
    private String studentId;
    private String studentName;

    private Map<String, Integer> answers;

    private int score;
    private int totalMarks;

    private Instant submittedAt;
}