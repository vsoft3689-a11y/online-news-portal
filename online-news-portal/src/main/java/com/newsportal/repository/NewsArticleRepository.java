// NewsArticleRepository.java
package com.newsportal.repository;

import com.newsportal.model.NewsArticle;
import com.newsportal.model.ArticleStatus;
import com.newsportal.model.User;
import com.newsportal.model.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface NewsArticleRepository extends JpaRepository<NewsArticle, Long> {
    List<NewsArticle> findByStatus(ArticleStatus status);
    List<NewsArticle> findByStatusAndCategory(ArticleStatus status, Category category);
    List<NewsArticle> findByReporter(User reporter);
    List<NewsArticle> findByReporterAndStatus(User reporter, ArticleStatus status);
}
