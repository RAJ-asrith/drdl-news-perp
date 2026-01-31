package com.example.news.repository;

import com.example.news.model.Category2;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface Category2Repository extends JpaRepository<Category2, Long> {
    
    // ✅ Custom method to find subcategories by category1_id
    List<Category2> findByCategory1Id(Long category1Id);
}
