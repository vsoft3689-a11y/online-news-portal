// NewsArticleService.java
package com.newsportal.service;

import com.newsportal.model.NewsArticle;
import com.newsportal.model.ArticleStatus;
import com.newsportal.model.User;
import com.newsportal.model.Category;
import com.newsportal.repository.NewsArticleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class NewsArticleService {
    
    @Autowired
    private NewsArticleRepository newsArticleRepository;
    
    @Autowired
    private CategoryService categoryService;
    
    public NewsArticle createArticle(String title, String content, String imageUrl, 
                                   Long categoryId, User reporter) {
        Category category = categoryService.getCategoryById(categoryId)
            .orElseThrow(() -> new RuntimeException("Category not found"));
        
        NewsArticle article = new NewsArticle();
        article.setTitle(title);
        article.setContent(content);
        article.setImageUrl(imageUrl);
        article.setCategory(category);
        article.setReporter(reporter);
        article.setStatus(ArticleStatus.PENDING);
        
        return newsArticleRepository.save(article);
    }
    
    public List<NewsArticle> getPendingArticles() {
        return newsArticleRepository.findByStatus(ArticleStatus.PENDING);
    }
    
    public List<NewsArticle> getApprovedArticles() {
        return newsArticleRepository.findByStatus(ArticleStatus.APPROVED);
    }
    
    public List<NewsArticle> getApprovedArticlesByCategory(Long categoryId) {
        Category category = categoryService.getCategoryById(categoryId)
            .orElseThrow(() -> new RuntimeException("Category not found"));
        return newsArticleRepository.findByStatusAndCategory(ArticleStatus.APPROVED, category);
    }
    
    public List<NewsArticle> getArticlesByReporter(User reporter) {
        return newsArticleRepository.findByReporter(reporter);
    }
    
    public NewsArticle updateArticleStatus(Long articleId, ArticleStatus status) {
        NewsArticle article = newsArticleRepository.findById(articleId)
            .orElseThrow(() -> new RuntimeException("Article not found"));
        
        article.setStatus(status);
        return newsArticleRepository.save(article);
    }
    
    public NewsArticle getArticleById(Long id) {
        return newsArticleRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Article not found"));
    }
    
    public void deleteArticle(Long id) {
        NewsArticle article = newsArticleRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Article not found"));
        newsArticleRepository.delete(article);
    }
}