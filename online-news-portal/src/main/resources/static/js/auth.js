// Handle login form
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const messageDiv = document.getElementById('message');

            try {
                const response = await fetch(`${API_BASE}/auth/login`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ email, password })
                });

                const data = await response.json();

                if (response.ok) {
                    AuthService.setToken(data.token);
                    AuthService.setUser({
                        name: data.name,
                        role: data.role
                    });

                    UIHelper.showAlert('Login successful! Redirecting...', 'success');
                    
                    // Redirect based on role
                    setTimeout(() => {
                        switch(data.role) {
                            case 'ADMIN':
                                window.location.href = '/html/dashboard-admin.html';
                                break;
                            case 'REPORTER':
                                window.location.href = '/html/dashboard-reporter.html';
                                break;
                            default:
                                window.location.href = '/html/dashboard-user.html';
                        }
                    }, 1000);
                } else {
                    UIHelper.showAlert(data.message || 'Login failed', 'danger');
                }
            } catch (error) {
                UIHelper.showAlert('Login failed. Please try again.', 'danger');
            }
        });
    }

    // Handle registration form
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const formData = new FormData(registerForm);
            const userData = {
                name: formData.get('name'),
                email: formData.get('email'),
                password: formData.get('password'),
                role: formData.get('role')
            };

            try {
                const response = await fetch(`${API_BASE}/auth/register`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(userData)
                });

                const data = await response.json();

                if (response.ok) {
                    UIHelper.showAlert('Registration successful! Please login.', 'success');
                    setTimeout(() => {
                        window.location.href = '/html/login.html';
                    }, 2000);
                } else {
                    UIHelper.showAlert(data.message || 'Registration failed', 'danger');
                }
            } catch (error) {
                UIHelper.showAlert('Registration failed. Please try again.', 'danger');
            }
        });
    }

    // Check if user is already logged in
    if (AuthService.isAuthenticated() && 
        (window.location.pathname.includes('login.html') || 
         window.location.pathname.includes('register.html'))) {
        const user = AuthService.getUser();
        switch(user.role) {
            case 'ADMIN':
                window.location.href = '/html/dashboard-admin.html';
                break;
            case 'REPORTER':
                window.location.href = '/html/dashboard-reporter.html';
                break;
            default:
                window.location.href = '/html/dashboard-user.html';
        }
    }
});