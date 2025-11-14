class ReporterService {
    static async loadMyArticles() {
        const container = document.getElementById('articlesContainer');
        if (!container) return;

        UIHelper.showLoading(container);

        try {
            const articles = await ApiService.get('/reporter/articles');
            container.innerHTML = '';
            
            if (!articles || articles.length === 0) {
                container.innerHTML = `
                    <div class="col-12">
                        <div class="alert alert-info">
                            You haven't submitted any articles yet.
                            <a href="#submitArticle" class="alert-link">Submit your first article</a>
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
                <div class="col-12">
                    <div class="alert alert-danger">
                        Failed to load articles: ${error.message}
                    </div>
                </div>
            `;
        }
    }

    static createArticleCard(article) {
        const statusBadge = this.getStatusBadge(article.status);
        
        return `
            <div class="col-md-6 col-lg-4 mb-4">
                <div class="card news-card h-100">
                    <div class="position-relative">
                        ${article.imageUrl ? 
                            `<img src="${article.imageUrl}" class="card-img-top news-image" alt="${article.title}">` : 
                            `<div class="card-img-top news-image card-img-placeholder">📰 News Image</div>`
                        }
                        ${statusBadge}
                    </div>
                    <div class="card-body d-flex flex-column">
                        <h5 class="card-title">${article.title}</h5>
                        <p class="card-text flex-grow-1">${UIHelper.truncateText(article.content || 'No content available', 100)}</p>
                        <div class="mt-auto">
                            <small class="text-muted">
                                Category: ${article.category ? article.category.name : 'Uncategorized'} • 
                                ${UIHelper.formatDate(article.createdAt)}
                            </small>
                            <div class="mt-2 action-buttons">
                                ${article.status === 'PENDING' ? `
                                    <button class="btn btn-warning btn-sm" onclick="ReporterService.editArticle(${article.id})">Edit</button>
                                    <button class="btn btn-danger btn-sm" onclick="ReporterService.deleteArticle(${article.id})">Delete</button>
                                ` : ''}
                                <button class="btn btn-info btn-sm" onclick="ReporterService.viewArticle(${article.id})">View</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    static getStatusBadge(status) {
        const statusClass = {
            'PENDING': 'warning',
            'APPROVED': 'success',
            'REJECTED': 'danger'
        }[status] || 'secondary';
        
        return `<span class="badge bg-${statusClass} status-badge">${status}</span>`;
    }

    static async submitArticle(formData) {
        try {
            await ApiService.post('/reporter/articles', formData);
            UIHelper.showAlert('Article submitted successfully! Waiting for admin approval.', 'success');
            this.loadMyArticles();
            document.getElementById('submitArticleForm').reset();
        } catch (error) {
            UIHelper.showAlert('Failed to submit article: ' + error.message, 'danger');
        }
    }

    static async deleteArticle(articleId) {
        if (!confirm('Are you sure you want to delete this article?')) return;

        try {
            await ApiService.delete(`/reporter/articles/${articleId}`);
            UIHelper.showAlert('Article deleted successfully!', 'success');
            this.loadMyArticles();
        } catch (error) {
            UIHelper.showAlert('Failed to delete article: ' + error.message, 'danger');
        }
    }

    static editArticle(articleId) {
        // Implement edit functionality
        UIHelper.showAlert('Edit functionality coming soon!', 'info');
    }

    static viewArticle(articleId) {
        window.open(`/html/news-detail.html?id=${articleId}`, '_blank');
    }

    static async loadCategories(selectId) {
        const select = document.getElementById(selectId);
        if (!select) return;

        try {
            const categories = await ApiService.get('/admin/categories');
            select.innerHTML = '<option value="">Select Category</option>';
            
            categories.forEach(category => {
                const option = document.createElement('option');
                option.value = category.id;
                option.textContent = category.name;
                select.appendChild(option);
            });
        } catch (error) {
            console.error('Failed to load categories:', error);
        }
    }
}

// Initialize reporter dashboard
document.addEventListener('DOMContentLoaded', function() {
    if (!AuthService.checkAuth()) return;
    AuthService.redirectBasedOnRole();

    // Load reporter data
    if (document.getElementById('articlesContainer')) {
        ReporterService.loadMyArticles();
        ReporterService.loadCategories('categoryId');
    }

    // Handle article submission
    const submitForm = document.getElementById('submitArticleForm');
    if (submitForm) {
        submitForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const formData = {
                title: document.getElementById('title').value,
                content: document.getElementById('content').value,
                imageUrl: document.getElementById('imageUrl').value,
                categoryId: document.getElementById('categoryId').value
            };

            if (!formData.title || !formData.content || !formData.categoryId) {
                UIHelper.showAlert('Please fill in all required fields', 'warning');
                return;
            }

            await ReporterService.submitArticle(formData);
        });
    }
});