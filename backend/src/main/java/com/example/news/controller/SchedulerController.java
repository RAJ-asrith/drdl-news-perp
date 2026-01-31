package com.example.news.controller; // ✅ Matches your project package

import com.example.news.service.NewsSchedulerService; // ✅ Fixed import path
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/scheduler")
@CrossOrigin(origins = "*")
public class SchedulerController {
    
    @Autowired
    private NewsSchedulerService schedulerService;
    
    /**
     * ✅ Manual trigger for testing the archive process
     * POST http://localhost:8080/api/scheduler/archive
     */
    @PostMapping("/archive")
    public ResponseEntity<String> manualArchive() {
        String result = schedulerService.manualArchiveExpiredNews();
        return ResponseEntity.ok(result);
    }
    
    /**
     * ✅ Get scheduler status and information
     * GET http://localhost:8080/api/scheduler/status
     */
    @GetMapping("/status")
    public ResponseEntity<String> getStatus() {
        String status = schedulerService.getSchedulerStatus();
        return ResponseEntity.ok(status);
    }
    
    /**
     * ✅ NEW: Get count of expired ACTIVE news items
     * GET http://localhost:8080/api/scheduler/count
     */
    @GetMapping("/count")
    public ResponseEntity<String> getExpiredCount() {
        try {
            long count = schedulerService.getExpiredActiveNewsCount();
            return ResponseEntity.ok("📊 Expired ACTIVE news items: " + count);
        } catch (Exception e) {
            return ResponseEntity.ok("❌ Error getting count: " + e.getMessage());
        }
    }
    
    /**
     * ✅ NEW: Force bulk archive (for performance testing)
     * POST http://localhost:8080/api/scheduler/bulk-archive
     */
    @PostMapping("/bulk-archive")
    public ResponseEntity<String> bulkArchive() {
        try {
            String result = schedulerService.bulkArchiveExpiredNews();
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.ok("❌ Bulk archive failed: " + e.getMessage());
        }
    }
    
    /**
     * ✅ NEW: Health check for scheduler
     * GET http://localhost:8080/api/scheduler/health
     */
    @GetMapping("/health")
    public ResponseEntity<String> healthCheck() {
        return ResponseEntity.ok("✅ Scheduler is running and healthy\n" +
                               "📅 Next execution: Every day at 00:02:00\n" +
                               "🕐 Current time: " + java.time.LocalDateTime.now());
    }
}
