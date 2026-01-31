package com.example.news.repository;

import com.example.news.model.Category1;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface Category1Repository extends JpaRepository<Category1, Long> {
    // Basic CRUD operations are automatically provided by JpaRepository
}
