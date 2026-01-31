package com.example.news; // <--- this matches your package

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling // ✅ ADD THIS ANNOTATION TO ENABLE SCHEDULING
public class NewsManagementApplication {
    public static void main(String[] args) {
        SpringApplication.run(NewsManagementApplication.class, args);
    }
}
