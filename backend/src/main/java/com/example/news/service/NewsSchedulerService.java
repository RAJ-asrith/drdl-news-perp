package com.example.news.service; // ✅ Matches your project package

import com.example.news.model.News; // ✅ Fixed import path
import com.example.news.repository.NewsRepository; // ✅ Fixed import path
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.logging.Logger;

@Service
public class NewsSchedulerService {
    
    private static final Logger logger = Logger.getLogger(NewsSchedulerService.class.getName());
    
    @Autowired
    private NewsRepository newsRepository;
    
    /**
     * ✅ SCHEDULED TASK: Runs every day at 12:02 AM (00:02:00)
     * Automatically archives ACTIVE news items whose eventToDate has passed
     */
    @Scheduled(cron = "0 2 0 * * *") // Second, Minute, Hour, Day, Month, DayOfWeek
    @Transactional
    public void autoArchiveExpiredNews() {
        try {
            LocalDate yesterday = LocalDate.now().minusDays(1);
            
            logger.info("🔍 SCHEDULER: Starting auto-archive process at " + 
                       LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"))); // ✅ Fixed DateTimeFormatter
            logger.info("📅 Checking for ACTIVE news with eventToDate <= " + yesterday);
            
            // ✅ Find all ACTIVE news where eventToDate is yesterday or earlier
            List<News> expiredActiveNews = newsRepository.findByStatusAndEventToDateLessThanEqual(
                "ACTIVE", 
                yesterday
            );
            
            if (expiredActiveNews.isEmpty()) {
                logger.info("✅ No expired ACTIVE news items found. Nothing to archive.");
                return;
            }
            
            logger.info("📦 Found " + expiredActiveNews.size() + " expired ACTIVE news items to archive:");
            
            int archivedCount = 0;
            
            for (News news : expiredActiveNews) {
                try {
                    String oldStatus = news.getStatus();
                    news.setStatus("ARCHIVED");
                    newsRepository.save(news);
                    
                    archivedCount++;
                    
                    logger.info("✅ NEWS #" + news.getNewsNo() + 
                              " - Status changed from " + oldStatus + " → ARCHIVED" +
                              " (eventToDate: " + news.getEventToDate() + ")");
                    
                } catch (Exception e) {
                    logger.severe("❌ Failed to archive NEWS #" + news.getNewsNo() + 
                                ": " + e.getMessage());
                }
            }
            
            logger.info("🎯 AUTO-ARCHIVE COMPLETED: Successfully archived " + 
                       archivedCount + " out of " + expiredActiveNews.size() + " items");
            
        } catch (Exception e) {
            logger.severe("💥 SCHEDULER ERROR: Auto-archive failed - " + e.getMessage());
            e.printStackTrace();
        }
    }
    
    /**
     * ✅ Manual trigger method for testing
     * Called via REST endpoint for testing purposes
     */
    public String manualArchiveExpiredNews() {
        try {
            LocalDate yesterday = LocalDate.now().minusDays(1);
            
            // Check count first
            List<News> expiredActiveNews = newsRepository.findByStatusAndEventToDateLessThanEqual(
                "ACTIVE", 
                yesterday
            );
            
            if (expiredActiveNews.isEmpty()) {
                return "✅ No expired ACTIVE news items found. Nothing to archive.";
            }
            
            logger.info("🔧 MANUAL TRIGGER: Processing " + expiredActiveNews.size() + " expired items");
            autoArchiveExpiredNews();
            
            return "✅ Manual archive process completed successfully - processed " + expiredActiveNews.size() + " items";
        } catch (Exception e) {
            logger.severe("❌ Manual archive failed: " + e.getMessage());
            return "❌ Manual archive process failed: " + e.getMessage();
        }
    }
    
    /**
     * ✅ Get status of scheduler with detailed information
     */
    public String getSchedulerStatus() {
        try {
            LocalDate yesterday = LocalDate.now().minusDays(1);
            
            List<News> expiredActiveNews = newsRepository.findByStatusAndEventToDateLessThanEqual(
                "ACTIVE", 
                yesterday
            );
            
            // Get total counts for context
            long totalActive = newsRepository.countByStatus("ACTIVE");
            long totalArchived = newsRepository.countByStatus("ARCHIVED");
            
            return "📊 Scheduler Status Report:\n" +
                   "══════════════════════════\n" +
                   "🕐 Current time: " + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")) + "\n" +
                   "⏰ Next scheduled run: Every day at 00:02:00\n" +
                   "📅 Check date: " + yesterday + " (yesterday)\n" +
                   "\n📈 Current Statistics:\n" +
                   "  • Total ACTIVE items: " + totalActive + "\n" +
                   "  • Total ARCHIVED items: " + totalArchived + "\n" +
                   "  • Expired ACTIVE items pending archive: " + expiredActiveNews.size() + "\n" +
                   "\n🎯 Scheduler Status: " + (expiredActiveNews.isEmpty() ? "✅ All up to date" : "⚠️ Items pending archive");
        } catch (Exception e) {
            return "❌ Error getting scheduler status: " + e.getMessage();
        }
    }
    
    /**
     * ✅ NEW: Get count of expired ACTIVE news items
     */
    public long getExpiredActiveNewsCount() {
        LocalDate yesterday = LocalDate.now().minusDays(1);
        return newsRepository.countExpiredActiveNews(yesterday);
    }
    
    /**
     * ✅ NEW: Bulk archive method for high performance
     */
    @Transactional
    public String bulkArchiveExpiredNews() {
        try {
            LocalDate yesterday = LocalDate.now().minusDays(1);
            
            logger.info("🚀 BULK ARCHIVE: Starting bulk archive process");
            
            // Get count first for logging
            long expiredCount = newsRepository.countExpiredActiveNews(yesterday);
            
            if (expiredCount == 0) {
                return "✅ No expired ACTIVE news items found. Nothing to archive.";
            }
            
            // Perform bulk update
            int archivedCount = newsRepository.bulkArchiveExpiredActiveNews(yesterday);
            
            logger.info("🎯 BULK ARCHIVE COMPLETED: Successfully archived " + archivedCount + " items");
            
            return "✅ Bulk archive completed successfully: " + archivedCount + " items processed";
            
        } catch (Exception e) {
            logger.severe("💥 BULK ARCHIVE ERROR: " + e.getMessage());
            return "❌ Bulk archive failed: " + e.getMessage();
        }
    }
    
    /**
     * ✅ NEW: Get detailed report of expired items
     */
    public String getExpiredNewsReport() {
        try {
            LocalDate yesterday = LocalDate.now().minusDays(1);
            
            List<News> expiredActiveNews = newsRepository.findByStatusAndEventToDateLessThanEqual(
                "ACTIVE", 
                yesterday
            );
            
            if (expiredActiveNews.isEmpty()) {
                return "✅ No expired ACTIVE news items found.";
            }
            
            StringBuilder report = new StringBuilder();
            report.append("📋 Expired ACTIVE News Items Report:\n");
            report.append("═══════════════════════════════════\n");
            report.append("Total expired items: ").append(expiredActiveNews.size()).append("\n\n");
            
            for (News news : expiredActiveNews) {
                report.append("📰 NEWS #").append(news.getNewsNo())
                      .append(" - EventToDate: ").append(news.getEventToDate())
                      .append(" (").append(java.time.Period.between(news.getEventToDate(), LocalDate.now()).getDays())
                      .append(" days overdue)\n");
            }
            
            return report.toString();
            
        } catch (Exception e) {
            return "❌ Error generating report: " + e.getMessage();
        }
    }
}
