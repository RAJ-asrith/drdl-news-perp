package com.example.news.controller;

import com.example.news.model.News;
import com.example.news.service.NewsService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import jakarta.servlet.http.HttpServletRequest;
import java.time.LocalDate;
import java.util.Optional;
import java.util.Map;

@RestController
@RequestMapping("/api/news")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class NewsController {

    private final NewsService newsService;

    // ✅ Paginated news fetch
    @GetMapping
    public ResponseEntity<Page<News>> getNews(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(newsService.getNews(page, size));
    }

    // ✅ Create news with optional attachment
    @PostMapping
    public ResponseEntity<News> createNews(
            @RequestParam(required = false) String category1,
            @RequestParam(required = false) String category2,
            @RequestParam(required = false) String category3,
            @RequestParam String message,
            @RequestParam String drdlSiteInDrona,
            @RequestParam String eventFromDate,
            @RequestParam String eventToDate,
            @RequestParam String postedBy,
            @RequestParam(required = false) String onBehalfOf,      
            @RequestParam(required = false) String purseno,         
            @RequestParam String directorate,
            @RequestParam String contactNumber,
            @RequestParam String status,
            @RequestParam String postDate,
            @RequestParam String createdAt,
            @RequestParam(required = false, name = "attachment") MultipartFile attachment,
            HttpServletRequest request
    ) throws Exception {

        News news = new News();
        news.setCategory1(category1);
        news.setCategory2(category2);
        news.setCategory3(category3);
        news.setMessage(message);
        news.setDrdlSiteInDrona(drdlSiteInDrona);

        news.setEventFromDate(LocalDate.parse(eventFromDate));
        news.setEventToDate(LocalDate.parse(eventToDate));
        news.setPostDate(LocalDate.parse(postDate));

        news.setPostedBy(postedBy);
        news.setOnBehalfOf(onBehalfOf);          
        news.setPurseNo(purseno);                
        news.setDirectorate(directorate);
        news.setContactNumber(contactNumber);
        news.setStatus(status);
        news.setFromIp(getClientIpAddress(request));
        news.setVoice(null);
        return ResponseEntity.ok(newsService.saveNews(news, attachment));
    }

    // ✅ **NEW: Update news content endpoint**
    @PutMapping("/{newsNo}")
    public ResponseEntity<?> updateNews(
            @PathVariable String newsNo,
            @RequestBody Map<String, Object> updateData
    ) {
        try {
            System.out.println("Update request for newsNo: " + newsNo);
            System.out.println("Update data: " + updateData);
            
            Optional<News> optionalNews = newsService.findById(newsNo);
            if (optionalNews.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("News not found with ID: " + newsNo);
            }

            News news = optionalNews.get();
            
            // Update only the editable fields
            if (updateData.containsKey("message") && updateData.get("message") != null) {
                String message = updateData.get("message").toString();
                if (!message.trim().isEmpty()) {
                    news.setMessage(message);
                    System.out.println("Updated message: " + message);
                }
            }
            
            if (updateData.containsKey("eventFromDate") && updateData.get("eventFromDate") != null) {
                String eventFromDate = updateData.get("eventFromDate").toString();
                if (!eventFromDate.trim().isEmpty()) {
                    news.setEventFromDate(LocalDate.parse(eventFromDate));
                    System.out.println("Updated eventFromDate: " + eventFromDate);
                }
            }
            
            if (updateData.containsKey("eventToDate") && updateData.get("eventToDate") != null) {
                String eventToDate = updateData.get("eventToDate").toString();
                if (!eventToDate.trim().isEmpty()) {
                    news.setEventToDate(LocalDate.parse(eventToDate));
                    System.out.println("Updated eventToDate: " + eventToDate);
                }
            }

            News updatedNews = newsService.updateNews(news);
            System.out.println("News updated successfully: " + updatedNews.getNewsNo());
            return ResponseEntity.ok(updatedNews);
            
        } catch (Exception e) {
            System.err.println("Error updating news: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error updating news: " + e.getMessage());
        }
    }

    // ✅ Update news status (existing)
    @PutMapping("/{id}/status")
    public ResponseEntity<String> updateNewsStatus(
            @PathVariable String id,
            @RequestParam String status,
            @RequestParam(required = false) String rejectRemarks
    ) {
        Optional<News> optionalNews = newsService.findById(id);
        if (optionalNews.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("News not found");
        }

        News news = optionalNews.get();
        news.setStatus(status);
        news.setRejectRemarks("REJECTED".equalsIgnoreCase(status) ? rejectRemarks : null);

        newsService.updateNews(news);
        return ResponseEntity.ok("Status updated successfully");
    }

    // ✅ Helper method to get client IP address
    private String getClientIpAddress(HttpServletRequest request) {
        String xForwardedForHeader = request.getHeader("X-Forwarded-For");
        if (xForwardedForHeader == null || xForwardedForHeader.isEmpty()) {
            return request.getRemoteAddr();
        } else {
            // Split by comma, get first IP, and trim whitespace
            String firstIp = xForwardedForHeader.split(",")[0];
            return firstIp.trim();
        }
    }
}
