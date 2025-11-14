// CommentRepository.java
package com.newsportal.repository;

import com.newsportal.model.Comment;
import com.newsportal.model.NewsArticle;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CommentRepository extends JpaRepository<Comment, Long> {
    List<Comment> findByArticle(NewsArticle article);
    List<Comment> findByArticleId(Long articleId);
}
