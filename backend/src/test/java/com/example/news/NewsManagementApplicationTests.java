package com.example.news;

import com.example.news.service.NewsService;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;

@SpringBootTest(classes = NewsManagementApplication.class)
class NewsManagementApplicationTests {

    // Mock the NewsService to avoid file operations during tests
    @MockBean
    private NewsService newsService;

    @Test
    void contextLoads() {
        // This test passes if Spring ApplicationContext loads successfully
    }
}
