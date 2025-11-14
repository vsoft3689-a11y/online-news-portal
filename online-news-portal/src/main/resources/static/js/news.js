class NewsService {
    static async loadPublishedNews(containerId, categoryId = null) {
        const container = document.getElementById(containerId);
        if (!container) return;

        UIHelper.showLoading(container);

        try {
            const url = categoryId ? `/news/published/category/${categoryId}` : '/news/published';
            const articles = await ApiService.get(url);
            
            container.innerHTML = '';
            
            if (!articles || articles.length === 0) {
                container.innerHTML = `
                    <div class="col-12 text-center">
                        <div class="alert alert-info">
                            No news articles available yet.
                        </div>
                    </div>
                `;
                return;
            }
            
            articles.forEach(article => {
                const articleCard = this.createArticleCard(article);
                container.innerHTML += articleCard;
            });
        } catch (error) {
            container.innerHTML = `
                <div class="col-12 text-center">
                    <div class="alert alert-danger">
                        Failed to load news: ${error.message}
                    </div>
                </div>
            `;
        }
    }

    static createArticleCard(article) {
        return `
            <div class="col-md-6 col-lg-4 mb-4">
                <div class="card news-card h-100">
                    <div class="position-relative">
                        ${article.imageUrl ? 
                            `<img src="${article.imageUrl}" class="card-img-top news-image" alt="${article.title}">` : 
                            `<div class="card-img-top news-image card-img-placeholder">📰 News Image</div>`
                        }
                        <span class="badge category-badge position-absolute top-0 start-0 m-2">
                            ${article.category ? article.category.name : 'Uncategorized'}
                        </span>
                    </div>
                    <div class="card-body d-flex flex-column">
                        <h5 class="card-title">${article.title}</h5>
                        <p class="card-text flex-grow-1">${UIHelper.truncateText(article.content || 'No content available', 150)}</p>
                        <div class="mt-auto">
                            <small class="text-muted">
                                By ${article.reporter ? article.reporter.name : 'Unknown'} • 
                                ${UIHelper.formatDate(article.createdAt)}
                            </small>
                            <div class="mt-2">
                                <a href="/html/news-detail.html?id=${article.id}" class="btn btn-primary btn-sm">Read More</a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    static async loadNewsDetail(articleId) {
        try {
            const article = await ApiService.get(`/news/${articleId}`);
            this.displayNewsDetail(article);
            this.loadComments(articleId);
        } catch (error) {
            UIHelper.showAlert('Failed to load news article', 'danger');
        }
    }

    static displayNewsDetail(article) {
        document.getElementById('newsTitle').textContent = article.title;
        document.getElementById('newsCategory').textContent = article.category ? article.category.name : 'Uncategorized';
        document.getElementById('newsReporter').textContent = article.reporter ? article.reporter.name : 'Unknown';
        document.getElementById('newsDate').textContent = UIHelper.formatDate(article.createdAt);
        document.getElementById('newsContent').innerHTML = article.content.replace(/\n/g, '<br>');
        
        const newsImage = document.getElementById('newsImage');
        if (article.imageUrl) {
            newsImage.src = article.imageUrl;
            newsImage.style.display = 'block';
        } else {
            newsImage.style.display = 'none';
        }
    }

    static async loadComments(articleId) {
        const container = document.getElementById('commentsContainer');
        if (!container) return;

        try {
            const comments = await ApiService.get(`/comments/article/${articleId}`);
            container.innerHTML = '';
            
            if (!comments || comments.length === 0) {
                container.innerHTML = '<p class="text-muted">No comments yet. Be the first to comment!</p>';
                return;
            }
            
            comments.forEach(comment => {
                const commentElement = this.createCommentElement(comment);
                container.innerHTML += commentElement;
            });
        } catch (error) {
            container.innerHTML = '<p class="text-danger">Failed to load comments</p>';
        }
    }

    static createCommentElement(comment) {
        return `
            <div class="card comment-card">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start">
                        <h6 class="card-title">${comment.user ? comment.user.name : 'Unknown User'}</h6>
                        <small class="text-muted">${UIHelper.formatDate(comment.createdAt)}</small>
                    </div>
                    <p class="card-text mt-2">${comment.text}</p>
                </div>
            </div>
        `;
    }

    static async submitComment(articleId, commentText) {
        try {
            await ApiService.post('/comments', {
                text: commentText,
                articleId: articleId
            });
            
            UIHelper.showAlert('Comment added successfully!', 'success');
            this.loadComments(articleId);
            document.getElementById('commentText').value = '';
        } catch (error) {
            UIHelper.showAlert('Failed to add comment', 'danger');
        }
    }

    static async loadCategories(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;

        try {
            const categories = await ApiService.get('/admin/categories');
            container.innerHTML = '';
            
            categories.forEach(category => {
                const categoryElement = `
                    <a href="/html/category.html?id=${category.id}" class="btn btn-outline-primary m-1">
                        ${category.name}
                    </a>
                `;
                container.innerHTML += categoryElement;
            });
        } catch (error) {
            console.error('Failed to load categories:', error);
        }
    }
}

// Initialize news functionality
document.addEventListener('DOMContentLoaded', function() {
    // Load published news on home page
    if (document.getElementById('newsContainer')) {
        NewsService.loadPublishedNews('newsContainer');
        NewsService.loadCategories('categoriesList');
    }

    // Load news detail
    const urlParams = new URLSearchParams(window.location.search);
    const articleId = urlParams.get('id');
    if (articleId && document.getElementById('newsTitle')) {
        NewsService.loadNewsDetail(articleId);
    }

    // Load category news
    const categoryId = urlParams.get('id');
    if (categoryId && document.getElementById('categoryNewsContainer')) {
        NewsService.loadPublishedNews('categoryNewsContainer', categoryId);
        
        // Load category name
        NewsService.loadCategories('categoriesList').then(() => {
            const categoryBtn = document.querySelector(`[href="/html/category.html?id=${categoryId}"]`);
            if (categoryBtn) {
                document.getElementById('categoryName').textContent = categoryBtn.textContent.trim();
            }
        });
    }

    // Handle comment submission
    const commentForm = document.getElementById('commentForm');
    if (commentForm) {
        commentForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            if (!AuthService.checkAuth()) return;

            const commentText = document.getElementById('commentText').value.trim();
            if (!commentText) {
                UIHelper.showAlert('Please enter a comment', 'warning');
                return;
            }

            await NewsService.submitComment(articleId, commentText);
        });
    }
});