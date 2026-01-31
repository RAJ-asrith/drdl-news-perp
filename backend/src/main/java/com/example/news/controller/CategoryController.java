package com.example.news.controller;

import com.example.news.model.Category1;
import com.example.news.model.Category2;
import com.example.news.repository.Category1Repository;
import com.example.news.repository.Category2Repository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.persistence.EntityManager;
import jakarta.persistence.Query;
import jakarta.transaction.Transactional;
import java.util.List;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:3000")
public class CategoryController {
    
    @Autowired
    private Category1Repository category1Repository;
    
    @Autowired
    private Category2Repository category2Repository;
    
    @Autowired
    private EntityManager entityManager;
    
    // ✅ GET /api/category1 - Get all main categories
    @GetMapping("/category1")
    public ResponseEntity<List<Category1>> getAllCategory1() {
        try {
            System.out.println("🔍 Fetching all Category1 records...");
            List<Category1> categories = category1Repository.findAll();
            System.out.println("✅ Found " + categories.size() + " Category1 records");
            
            for (Category1 cat : categories) {
                System.out.println("Category: " + cat.toString());
            }
            
            return ResponseEntity.ok(categories);
        } catch (Exception e) {
            System.err.println("❌ Error fetching Category1: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.internalServerError().build();
        }
    }
    
    // ✅ GET /api/category1/{id}/category2 - Get subcategories for a specific category
    @GetMapping("/category1/{category1Id}/category2")
    public ResponseEntity<List<Category2>> getCategory2ByCategory1(
            @PathVariable Long category1Id) {
        try {
            System.out.println("🔍 Fetching Category2 for Category1 ID: " + category1Id);
            List<Category2> subcategories = category2Repository.findByCategory1Id(category1Id);
            System.out.println("✅ Found " + subcategories.size() + " Category2 records");
            
            for (Category2 subcat : subcategories) {
                System.out.println("Subcategory: " + subcat.toString());
            }
            
            return ResponseEntity.ok(subcategories);
        } catch (Exception e) {
            System.err.println("❌ Error fetching Category2 for Category1 ID " + category1Id + ": " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.internalServerError().build();
        }
    }
    
    // ✅ INSERT DATA USING REPOSITORY (Clean Method)
    @GetMapping("/category1/insert-data")
    @Transactional
    public ResponseEntity<String> insertTestData() {
        try {
            // Check if data already exists
            long existingCount = category1Repository.count();
            if (existingCount > 0) {
                return ResponseEntity.ok("✅ Data already exists! Found " + existingCount + " categories. Use /api/category1 to see them.");
            }
            
            // Insert Category1 using repository
            Category1 tech = category1Repository.save(new Category1("Technical"));
            Category1 admin = category1Repository.save(new Category1("Administrative"));
            Category1 research = category1Repository.save(new Category1("Research"));
            Category1 general = category1Repository.save(new Category1("General"));
            
            System.out.println("✅ Inserted Category1 records with IDs: " + 
                tech.getCategory1Id() + ", " + admin.getCategory1Id() + ", " + 
                research.getCategory1Id() + ", " + general.getCategory1Id());
            
            // Insert Category2 using repository
            category2Repository.save(new Category2("Software Development", tech.getCategory1Id()));
            category2Repository.save(new Category2("Hardware", tech.getCategory1Id()));
            category2Repository.save(new Category2("Networking", tech.getCategory1Id()));
            category2Repository.save(new Category2("Cyber Security", tech.getCategory1Id()));
            category2Repository.save(new Category2("AI/ML Research", tech.getCategory1Id()));
            
            category2Repository.save(new Category2("Policies", admin.getCategory1Id()));
            category2Repository.save(new Category2("Meetings", admin.getCategory1Id()));
            category2Repository.save(new Category2("Training", admin.getCategory1Id()));
            category2Repository.save(new Category2("Announcements", admin.getCategory1Id()));
            
            category2Repository.save(new Category2("Defense Technology", research.getCategory1Id()));
            category2Repository.save(new Category2("Publications", research.getCategory1Id()));
            category2Repository.save(new Category2("Collaborations", research.getCategory1Id()));
            
            category2Repository.save(new Category2("News", general.getCategory1Id()));
            category2Repository.save(new Category2("Events", general.getCategory1Id()));
            category2Repository.save(new Category2("Achievements", general.getCategory1Id()));
            
            return ResponseEntity.ok("✅ Data inserted successfully! " +
                "Categories: " + category1Repository.count() + 
                ", Subcategories: " + category2Repository.count() + 
                ". Now test /api/category1");
            
        } catch (Exception e) {
            System.err.println("❌ Insert error: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.ok("❌ Insert error: " + e.getMessage());
        }
    }
    
    // ✅ DEBUG: Count records
    @GetMapping("/category1/count")
    public ResponseEntity<String> getCategory1Count() {
        try {
            long count = category1Repository.count();
            long count2 = category2Repository.count();
            return ResponseEntity.ok("Category1: " + count + " records, Category2: " + count2 + " records");
        } catch (Exception e) {
            return ResponseEntity.ok("Count error: " + e.getMessage());
        }
    }
    
    // ✅ BONUS: GET /api/category2 - Get all subcategories
    @GetMapping("/category2")
    public ResponseEntity<List<Category2>> getAllCategory2() {
        try {
            List<Category2> subcategories = category2Repository.findAll();
            return ResponseEntity.ok(subcategories);
        } catch (Exception e) {
            System.err.println("❌ Error fetching all Category2: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.internalServerError().build();
        }
    }
}
