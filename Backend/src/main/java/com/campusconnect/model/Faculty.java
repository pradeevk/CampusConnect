
package com.campusconnect.model;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Getter
@Setter
@NoArgsConstructor
@Document(collection = "faculties")
public class Faculty {

    @Id
    private String id;

    @Indexed(unique = true)
    private String employeeId;

    @Indexed(unique = true)
    private String email;

    private String name;
    private String department;
    private String designation;
}
