class AdminService {
    static async loadDashboardStats() {
        try {
            const [pendingArticles, users, categories] = await Promise.all([
                ApiService.get('/admin/articles/pending'),
                ApiService.get('/admin/users'),
                ApiService.get('/admin/categories')
            ]);

            document.getElementById('pendingCount').textContent = pendingArticles?.length || 0;
            document.getElementById('usersCount').textContent = users?.length || 0;
            document.getElementById('categoriesCount').textContent = categories?.length || 0;
        } catch (error) {
            console.error('Failed to load dashboard stats:', error);
        }
    }

    static async loadPendingArticles() {
        const container = document.getElementById('pendingArticlesContainer');
        if (!container) return;

        UIHelper.showLoading(container);

        try {
            const articles = await ApiService.get('/admin/articles/pending');
            container.innerHTML = '';
            
            if (!articles || articles.length === 0) {
                container.innerHTML = `
                    <div class="col-12">
                        <div class="alert alert-success">
                            No pending articles to review. Great job! 🎉
                        </div>
                    </div>
                `;
                return;
            }
            
            articles.forEach(article => {
                const articleCard = this.createPendingArticleCard(article);
                container.innerHTML += articleCard;
            });
        } catch (error) {
            container.innerHTML = `
                <div class="col-12">
                    <div class="alert alert-danger">
                        Failed to load pending articles: ${error.message}
                    </div>
                </div>
            `;
        }
    }

    static createPendingArticleCard(article) {
        return `
            <div class="col-md-6 mb-4">
                <div class="card news-card h-100">
                    <div class="position-relative">
                        ${article.imageUrl ? 
                            `<img src="${article.imageUrl}" class="card-img-top news-image" alt="${article.title}">` : 
                            `<div class="card-img-top news-image card-img-placeholder">📰 News Image</div>`
                        }
                        <span class="badge bg-warning status-badge">PENDING</span>
                    </div>
                    <div class="card-body d-flex flex-column">
                        <h5 class="card-title">${article.title}</h5>
                        <p class="card-text flex-grow-1">${UIHelper.truncateText(article.content || 'No content available', 150)}</p>
                        <div class="mt-auto">
                            <small class="text-muted">
                                By: ${article.reporter ? article.reporter.name : 'Unknown'} • 
                                Category: ${article.category ? article.category.name : 'Uncategorized'} • 
                                ${UIHelper.formatDate(article.createdAt)}
                            </small>
                            <div class="mt-2 action-buttons">
                                <button class="btn btn-success btn-sm" onclick="AdminService.approveArticle(${article.id})">Approve</button>
                                <button class="btn btn-danger btn-sm" onclick="AdminService.rejectArticle(${article.id})">Reject</button>
                                <button class="btn btn-info btn-sm" onclick="AdminService.viewArticle(${article.id})">View</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    static async approveArticle(articleId) {
        if (!confirm('Are you sure you want to approve this article?')) return;

        try {
            await ApiService.put(`/admin/articles/${articleId}/status`, { status: 'APPROVED' });
            UIHelper.showAlert('Article approved successfully!', 'success');
            this.loadPendingArticles();
            this.loadDashboardStats();
        } catch (error) {
            UIHelper.showAlert('Failed to approve article: ' + error.message, 'danger');
        }
    }

    static async rejectArticle(articleId) {
        if (!confirm('Are you sure you want to reject this article?')) return;

        try {
            await ApiService.put(`/admin/articles/${articleId}/status`, { status: 'REJECTED' });
            UIHelper.showAlert('Article rejected successfully!', 'success');
            this.loadPendingArticles();
            this.loadDashboardStats();
        } catch (error) {
            UIHelper.showAlert('Failed to reject article: ' + error.message, 'danger');
        }
    }

    static viewArticle(articleId) {
        window.open(`/html/news-detail.html?id=${articleId}`, '_blank');
    }

    static async loadUsers() {
        const container = document.getElementById('usersContainer');
        if (!container) return;

        UIHelper.showLoading(container);

        try {
            const users = await ApiService.get('/admin/users');
            container.innerHTML = '';
            
            if (!users || users.length === 0) {
                container.innerHTML = '<tr><td colspan="5" class="text-center">No users found</td></tr>';
                return;
            }
            
            users.forEach(user => {
                const userRow = this.createUserRow(user);
                container.innerHTML += userRow;
            });
        } catch (error) {
            container.innerHTML = '<tr><td colspan="5" class="text-center text-danger">Failed to load users</td></tr>';
        }
    }

    static createUserRow(user) {
        return `
            <tr>
                <td>${user.id}</td>
                <td>${user.name}</td>
                <td>${user.email}</td>
                <td><span class="badge bg-primary">${user.role}</span></td>
                <td>${UIHelper.formatDate(user.createdAt)}</td>
                <td class="table-actions">
                    ${user.role !== 'ADMIN' ? `
                        <button class="btn btn-danger btn-sm" onclick="AdminService.deactivateUser(${user.id})">
                            Deactivate
                        </button>
                    ` : '<span class="text-muted">Protected</span>'}
                </td>
            </tr>
        `;
    }

    static async deactivateUser(userId) {
        if (!confirm('Are you sure you want to deactivate this user?')) return;

        try {
            await ApiService.put(`/admin/users/${userId}/deactivate`);
            UIHelper.showAlert('User deactivated successfully!', 'success');
            this.loadUsers();
            this.loadDashboardStats();
        } catch (error) {
            UIHelper.showAlert('Failed to deactivate user: ' + error.message, 'danger');
        }
    }

    static async loadCategories() {
        const container = document.getElementById('categoriesContainer');
        if (!container) return;

        UIHelper.showLoading(container);

        try {
            const categories = await ApiService.get('/admin/categories');
            container.innerHTML = '';
            
            if (!categories || categories.length === 0) {
                container.innerHTML = '<tr><td colspan="4" class="text-center">No categories found</td></tr>';
                return;
            }
            
            categories.forEach(category => {
                const categoryRow = this.createCategoryRow(category);
                container.innerHTML += categoryRow;
            });
        } catch (error) {
            container.innerHTML = '<tr><td colspan="4" class="text-center text-danger">Failed to load categories</td></tr>';
        }
    }

    static createCategoryRow(category) {
        return `
            <tr>
                <td>${category.id}</td>
                <td>${category.name}</td>
                <td>${category.description || 'No description'}</td>
                <td class="table-actions">
                    <button class="btn btn-warning btn-sm" onclick="AdminService.editCategory(${category.id})">Edit</button>
                    <button class="btn btn-danger btn-sm" onclick="AdminService.deleteCategory(${category.id})">Delete</button>
                </td>
            </tr>
        `;
    }

    static async createCategory(formData) {
        try {
            await ApiService.post('/admin/categories', formData);
            UIHelper.showAlert('Category created successfully!', 'success');
            this.loadCategories();
            this.loadDashboardStats();
            document.getElementById('createCategoryForm').reset();
        } catch (error) {
            UIHelper.showAlert('Failed to create category: ' + error.message, 'danger');
        }
    }

    static editCategory(categoryId) {
        // Implement edit functionality
        UIHelper.showAlert('Edit category functionality coming soon!', 'info');
    }

    static async deleteCategory(categoryId) {
        if (!confirm('Are you sure you want to delete this category? This will affect associated articles.')) return;

        try {
            await ApiService.delete(`/admin/categories/${categoryId}`);
            UIHelper.showAlert('Category deleted successfully!', 'success');
            this.loadCategories();
            this.loadDashboardStats();
        } catch (error) {
            UIHelper.showAlert('Failed to delete category: ' + error.message, 'danger');
        }
    }
}

// Initialize admin dashboard
document.addEventListener('DOMContentLoaded', function() {
    if (!AuthService.checkAuth()) return;
    AuthService.redirectBasedOnRole();

    // Load admin data based on current page
    if (document.getElementById('pendingArticlesContainer')) {
        AdminService.loadPendingArticles();
    }

    if (document.getElementById('usersContainer')) {
        AdminService.loadUsers();
    }

    if (document.getElementById('categoriesContainer')) {
        AdminService.loadCategories();
    }

    // Load dashboard stats
    if (document.getElementById('pendingCount')) {
        AdminService.loadDashboardStats();
    }

    // Handle category creation
    const createCategoryForm = document.getElementById('createCategoryForm');
    if (createCategoryForm) {
        createCategoryForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const formData = {
                name: document.getElementById('categoryName').value,
                description: document.getElementById('categoryDescription').value
            };

            if (!formData.name) {
                UIHelper.showAlert('Category name is required', 'warning');
                return;
            }

            await AdminService.createCategory(formData);
        });
    }
});