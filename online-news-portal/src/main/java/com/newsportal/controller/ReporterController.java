// ReporterController.java
package com.newsportal.controller;

import com.newsportal.model.NewsArticle;
import com.newsportal.model.User;
import com.newsportal.service.NewsArticleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/reporter")
@CrossOrigin(origins = "*")
public class ReporterController {
    
    @Autowired
    private NewsArticleService newsArticleService;
    
    @PostMapping("/articles")
    public ResponseEntity<?> createArticle(@RequestBody ArticleRequest request, 
                                         @AuthenticationPrincipal User reporter) {
        try {
            NewsArticle article = newsArticleService.createArticle(
                request.getTitle(),
                request.getContent(),
                request.getImageUrl(),
                request.getCategoryId(),
                reporter
            );
            return ResponseEntity.ok(article);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    
    @GetMapping("/articles")
    public ResponseEntity<List<NewsArticle>> getMyArticles(@AuthenticationPrincipal User reporter) {
        return ResponseEntity.ok(newsArticleService.getArticlesByReporter(reporter));
    }
    
    @DeleteMapping("/articles/{id}")
    public ResponseEntity<?> deleteArticle(@PathVariable Long id, @AuthenticationPrincipal User reporter) {
        try {
            NewsArticle article = newsArticleService.getArticleById(id);
            if (!article.getReporter().getId().equals(reporter.getId())) {
                return ResponseEntity.badRequest().body("Not authorized to delete this article");
            }
            newsArticleService.deleteArticle(id);
            return ResponseEntity.ok("Article deleted successfully");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    
    // Inner class for article request
    public static class ArticleRequest {
        private String title;
        private String content;
        private String imageUrl;
        private Long categoryId;
        
        // Getters and Setters
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        
        public String getContent() { return content; }
        public void setContent(String content) { this.content = content; }
        
        public String getImageUrl() { return imageUrl; }
        public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
        
        public Long getCategoryId() { return categoryId; }
        public void setCategoryId(Long categoryId) { this.categoryId = categoryId; }
    }
}
