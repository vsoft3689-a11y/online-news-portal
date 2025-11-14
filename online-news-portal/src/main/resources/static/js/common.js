const API_BASE = 'http://localhost:8080/api';

class AuthService {
    static getToken() {
        return localStorage.getItem('token');
    }

    static setToken(token) {
        localStorage.setItem('token', token);
    }

    static getUser() {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    }

    static setUser(user) {
        localStorage.setItem('user', JSON.stringify(user));
    }

    static logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/html/login.html';
    }

    static isAuthenticated() {
        return this.getToken() !== null;
    }

    static getAuthHeaders() {
        return {
            'Authorization': `Bearer ${this.getToken()}`,
            'Content-Type': 'application/json'
        };
    }

    static redirectBasedOnRole() {
        const user = this.getUser();
        if (!user) {
            window.location.href = '/html/login.html';
            return;
        }

        const currentPage = window.location.pathname;
        const rolePages = {
            'ADMIN': 'dashboard-admin.html',
            'REPORTER': 'dashboard-reporter.html',
            'USER': 'dashboard-user.html'
        };

        const expectedPage = `/html/${rolePages[user.role]}`;
        
        if (!currentPage.includes(expectedPage)) {
            window.location.href = expectedPage;
        }
    }

    static checkAuth() {
        if (!this.isAuthenticated()) {
            window.location.href = '/html/login.html';
            return false;
        }
        return true;
    }
}

class ApiService {
    static async get(url) {
        const response = await fetch(`${API_BASE}${url}`, {
            headers: AuthService.getAuthHeaders()
        });
        return this.handleResponse(response);
    }

    static async post(url, data) {
        const response = await fetch(`${API_BASE}${url}`, {
            method: 'POST',
            headers: AuthService.getAuthHeaders(),
            body: JSON.stringify(data)
        });
        return this.handleResponse(response);
    }

    static async put(url, data) {
        const response = await fetch(`${API_BASE}${url}`, {
            method: 'PUT',
            headers: AuthService.getAuthHeaders(),
            body: JSON.stringify(data)
        });
        return this.handleResponse(response);
    }

    static async delete(url) {
        const response = await fetch(`${API_BASE}${url}`, {
            method: 'DELETE',
            headers: AuthService.getAuthHeaders()
        });
        return this.handleResponse(response);
    }

    static async handleResponse(response) {
        if (response.status === 401) {
            AuthService.logout();
            throw new Error('Authentication required');
        }

        const text = await response.text();
        if (!text) return null;

        try {
            return JSON.parse(text);
        } catch {
            return text;
        }
    }
}

class UIHelper {
    static showAlert(message, type = 'info') {
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert alert-${type} alert-dismissible fade show alert-message`;
        alertDiv.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;
        document.body.appendChild(alertDiv);
        
        setTimeout(() => {
            alertDiv.remove();
        }, 5000);
    }

    static showLoading(element) {
        element.innerHTML = `
            <div class="loading-spinner">
                <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden">Loading...</span>
                </div>
                <p class="mt-2">Loading...</p>
            </div>
        `;
    }

    static formatDate(dateString) {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    static truncateText(text, maxLength = 100) {
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength) + '...';
    }
}

// Initialize common functionality
document.addEventListener('DOMContentLoaded', function() {
    // Add logout functionality to all logout buttons
    const logoutButtons = document.querySelectorAll('.logout-btn');
    logoutButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            AuthService.logout();
        });
    });

    // Update user info in dashboard
    const user = AuthService.getUser();
    if (user) {
        const userInfoElements = document.querySelectorAll('.user-info');
        userInfoElements.forEach(element => {
            element.innerHTML = `
                <div class="user-avatar">${user.name.charAt(0).toUpperCase()}</div>
                <div>
                    <div class="fw-bold">${user.name}</div>
                    <small class="text-muted">${user.role}</small>
                </div>
            `;
        });
    }
});