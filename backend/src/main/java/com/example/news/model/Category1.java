package com.example.news.model;

import jakarta.persistence.*;

@Entity
@Table(name = "CATEGORY1")
public class Category1 {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "CATEGORY1_ID")
    private Long category1Id;
    
    @Column(name = "NAME", nullable = false, length = 100)
    private String name;
    
    // Default constructor
    public Category1() {}
    
    // Constructor with parameters
    public Category1(String name) {
        this.name = name;
    }
    
    // Getters and Setters
    public Long getCategory1Id() {
        return category1Id;
    }
    
    public void setCategory1Id(Long category1Id) {
        this.category1Id = category1Id;
    }
    
    public String getName() {
        return name;
    }
    
    public void setName(String name) {
        this.name = name;
    }
    
    @Override
    public String toString() {
        return "Category1{" +
                "category1Id=" + category1Id +
                ", name='" + name + '\'' +
                '}';
    }
}
