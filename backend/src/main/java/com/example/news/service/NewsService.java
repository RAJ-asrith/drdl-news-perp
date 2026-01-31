package com.example.news.service;

import com.example.news.model.News;
import com.example.news.repository.NewsRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class NewsService {

    private final NewsRepository newsRepository;

    @Value("${app.upload.dir}")
    private String uploadDir;

    // ✅ Fetch paginated news
    public Page<News> getNews(int page, int size) {
        return newsRepository.findAll(PageRequest.of(page, size));
    }

    // ✅ Save new News item
    public News saveNews(News news, MultipartFile attachment) throws IOException {

        // 1️⃣ Generate NEWSNO in DDMMYYNN format
        String datePart = new SimpleDateFormat("ddMMyy").format(new Date());
        String lastNewsNo = newsRepository.findLatestTodayNewsNo(datePart);

        int nextSeq = 1;
        if (lastNewsNo != null) {
            try {
                nextSeq = Integer.parseInt(lastNewsNo.substring(6)) + 1;
            } catch (NumberFormatException ignored) {
                nextSeq = 1; // fallback
            }
        }

        String newsNo = datePart + String.format("%02d", nextSeq);
        news.setNewsNo(newsNo);

        // 2️⃣ Handle attachment safely
        if (attachment != null && !attachment.isEmpty()) {
            Path dirPath = Paths.get(uploadDir);
            if (!Files.exists(dirPath)) {
                Files.createDirectories(dirPath);
            }

            String originalFilename = Optional.ofNullable(attachment.getOriginalFilename())
                    .filter(f -> !f.isBlank())
                    .orElse("file");

            String fileExtension = "";
            int dotIndex = originalFilename.lastIndexOf('.');
            if (dotIndex > 0) {
                fileExtension = originalFilename.substring(dotIndex); // includes the dot
                originalFilename = originalFilename.substring(0, dotIndex);
            }

            // ✅ Use NEWSNO prefix for uniqueness
            String newFilename = newsNo + "_" + originalFilename + fileExtension;
            Path filePath = dirPath.resolve(newFilename);

            // Save file
            attachment.transferTo(filePath.toFile());

            // Store only filename in DB
            news.setFirstFile(newFilename);
        }

        // 3️⃣ Save News object in DB
        return newsRepository.save(news);
    }

    // ✅ Find News by ID
    public Optional<News> findById(String id) {
        return newsRepository.findById(id);
    }

    // ✅ Update existing News
    public News updateNews(News news) {
        return newsRepository.save(news);
    }
}