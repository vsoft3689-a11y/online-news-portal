// NewsController.java
package com.newsportal.controller;

import com.newsportal.model.NewsArticle;
import com.newsportal.model.ArticleStatus;
import com.newsportal.model.User;
import com.newsportal.service.NewsArticleService;
import com.newsportal.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/news")
@CrossOrigin(origins = "*")
public class NewsController {
    
    @Autowired
    private NewsArticleService newsArticleService;
    
    @GetMapping("/published")
    public ResponseEntity<List<NewsArticle>> getPublishedNews() {
        return ResponseEntity.ok(newsArticleService.getApprovedArticles());
    }
    
    @GetMapping("/published/category/{categoryId}")
    public ResponseEntity<List<NewsArticle>> getPublishedNewsByCategory(@PathVariable Long categoryId) {
        return ResponseEntity.ok(newsArticleService.getApprovedArticlesByCategory(categoryId));
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<NewsArticle> getNewsArticle(@PathVariable Long id) {
        return ResponseEntity.ok(newsArticleService.getArticleById(id));
    }
}
