package com.campusconnect.model;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
public class Question {

    private String id;
    private String questionText;
    private List<String> options;
    private int correctOptionIndex;
    private int marks;
}