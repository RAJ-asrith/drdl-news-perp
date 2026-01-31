package com.example.news.repository;

import com.example.news.model.News;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface NewsRepository extends JpaRepository<News, String> {

    // ✅ EXISTING: Use correct Oracle column name NEWSNO (not news_no)
    @Query(value = "SELECT * FROM (" +
                   "SELECT NEWSNO FROM NEWS " +
                   "WHERE NEWSNO LIKE CONCAT(:todayPrefix, '%') " +
                   "ORDER BY NEWSNO DESC" +
                   ") WHERE ROWNUM = 1",
           nativeQuery = true)
    String findLatestTodayNewsNo(@Param("todayPrefix") String todayPrefix);

    // ✅ EXISTING: Optimized direct update without SELECT
    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("UPDATE News n SET n.status = :status, n.rejectRemarks = :rejectRemarks WHERE n.newsNo = :newsNo")
    int updateStatus(@Param("newsNo") String newsNo,
                     @Param("status") String status,
                     @Param("rejectRemarks") String rejectRemarks);

    // ✅ NEW: Find ACTIVE news items whose eventToDate has passed (for scheduler)
    List<News> findByStatusAndEventToDateLessThanEqual(String status, LocalDate date);

    // ✅ NEW: Alternative custom query if you prefer explicit JPQL
    @Query("SELECT n FROM News n WHERE n.status = :status AND n.eventToDate <= :date")
    List<News> findExpiredNewsByStatus(@Param("status") String status, @Param("date") LocalDate date);

    // ✅ NEW: Bulk update for scheduler (more efficient for large datasets)
    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("UPDATE News n SET n.status = 'ARCHIVED' WHERE n.status = 'ACTIVE' AND n.eventToDate <= :date")
    int bulkArchiveExpiredActiveNews(@Param("date") LocalDate date);

    // ✅ NEW: Count expired ACTIVE news for monitoring
    @Query("SELECT COUNT(n) FROM News n WHERE n.status = 'ACTIVE' AND n.eventToDate <= :date")
    long countExpiredActiveNews(@Param("date") LocalDate date);

    // ✅ MISSING METHOD: Count news by status (needed by NewsSchedulerService)
    @Query("SELECT COUNT(n) FROM News n WHERE n.status = :status")
    long countByStatus(@Param("status") String status);

    // ✅ NEW: Additional useful methods for statistics and monitoring

    /**
     * Get total count of all news items
     */
    @Query("SELECT COUNT(n) FROM News n")
    long getTotalNewsCount();

    /**
     * Count news by status with null handling
     */
    @Query("SELECT COUNT(n) FROM News n WHERE n.status = :status OR (n.status IS NULL AND :status IS NULL)")
    long countByStatusWithNull(@Param("status") String status);

    /**
     * Find all distinct statuses in the system
     */
    @Query("SELECT DISTINCT n.status FROM News n WHERE n.status IS NOT NULL ORDER BY n.status")
    List<String> findAllDistinctStatuses();

    /**
     * Get statistics summary for dashboard
     */
    @Query("SELECT n.status, COUNT(n) FROM News n WHERE n.status IS NOT NULL GROUP BY n.status ORDER BY n.status")
    List<Object[]> getStatusStatistics();

    /**
     * Find news items that will expire within X days (for proactive management)
     */
    @Query("SELECT n FROM News n WHERE n.status = 'ACTIVE' AND n.eventToDate BETWEEN :startDate AND :endDate ORDER BY n.eventToDate")
    List<News> findActiveNewsExpiringBetween(@Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    /**
     * Count active news items expiring within X days
     */
    @Query("SELECT COUNT(n) FROM News n WHERE n.status = 'ACTIVE' AND n.eventToDate BETWEEN :startDate AND :endDate")
    long countActiveNewsExpiringBetween(@Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    /**
     * Find recently archived items (for audit/reporting)
     */
    @Query("SELECT n FROM News n WHERE n.status = 'ARCHIVED' ORDER BY n.eventToDate DESC")
    List<News> findRecentlyArchivedNews();

    /**
     * Oracle-specific query to find latest news number with proper date handling
     */
    @Query(value = "SELECT NEWSNO FROM NEWS WHERE TRUNC(POST_DATE) = TRUNC(SYSDATE) ORDER BY NEWSNO DESC FETCH FIRST 1 ROWS ONLY",
           nativeQuery = true)
    String findLatestTodayNewsNoOracle();
}
