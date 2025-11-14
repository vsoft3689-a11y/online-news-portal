// CommentService.java
package com.newsportal.service;

import com.newsportal.model.ArticleStatus;
import com.newsportal.model.Comment;
import com.newsportal.model.NewsArticle;
import com.newsportal.model.User;
import com.newsportal.repository.CommentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class CommentService {
    
    @Autowired
    private CommentRepository commentRepository;
    
    @Autowired
    private NewsArticleService newsArticleService;
    
    public Comment addComment(String text, Long articleId, User user) {
        NewsArticle article = newsArticleService.getArticleById(articleId);
        
        if (article.getStatus() != ArticleStatus.APPROVED) {
            throw new RuntimeException("Cannot comment on unapproved articles");
        }
        
        Comment comment = new Comment(text, user, article);
        return commentRepository.save(comment);
    }
    
    public List<Comment> getCommentsByArticle(Long articleId) {
        return commentRepository.findByArticleId(articleId);
    }
    
    public void deleteComment(Long commentId) {
        Comment comment = commentRepository.findById(commentId)
            .orElseThrow(() -> new RuntimeException("Comment not found"));
        commentRepository.delete(comment);
    }
}