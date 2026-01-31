package com.example.news.model;

import jakarta.persistence.*;

@Entity
@Table(name = "CATEGORY2")
public class Category2 {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "CATEGORY2_ID")
    private Long category2Id;
    
    @Column(name = "NAME", nullable = false, length = 100)
    private String name;
    
    @Column(name = "CATEGORY1_ID", nullable = false)
    private Long category1Id;
    
    // Default constructor
    public Category2() {}
    
    // Constructor with parameters
    public Category2(String name, Long category1Id) {
        this.name = name;
        this.category1Id = category1Id;
    }
    
    // Getters and Setters
    public Long getCategory2Id() {
        return category2Id;
    }
    
    public void setCategory2Id(Long category2Id) {
        this.category2Id = category2Id;
    }
    
    public String getName() {
        return name;
    }
    
    public void setName(String name) {
        this.name = name;
    }
    
    public Long getCategory1Id() {
        return category1Id;
    }
    
    public void setCategory1Id(Long category1Id) {
        this.category1Id = category1Id;
    }
    
    @Override
    public String toString() {
        return "Category2{" +
                "category2Id=" + category2Id +
                ", name='" + name + '\'' +
                ", category1Id=" + category1Id +
                '}';
    }
}
