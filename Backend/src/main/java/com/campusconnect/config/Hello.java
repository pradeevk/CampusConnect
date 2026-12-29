package com.campusconnect.config;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class Hello
{
    @GetMapping("/name")
    public String hello(){
        return Service.name();
    }
}
