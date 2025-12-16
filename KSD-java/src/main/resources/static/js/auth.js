// Authentication JavaScript

// Login Form
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const voterId = document.getElementById('voterId').value;
        const password = document.getElementById('password').value;
        
        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'same-origin',
                body: JSON.stringify({ voterId, password })
            });
            
            const data = await response.json();
            
            if (data.success) {
                console.log('Login successful:', data);
                console.log('User role:', data.role);
                console.log('Voter ID:', data.voterId);
                
                // Store session info temporarily
                sessionStorage.setItem('justLoggedIn', 'true');
                sessionStorage.setItem('userRole', data.role);
                sessionStorage.setItem('voterId', data.voterId);
                
                // Longer delay to ensure session cookie is fully set
                showMessage('successMessage', 'Login successful! Redirecting...', 'success');
                setTimeout(() => {
                    // Redirect based on role
                    if (data.role === 'ADMIN') {
                        console.log('Redirecting to admin panel...');
                        window.location.href = '/admin';
                    } else {
                        console.log('Redirecting to voting page...');
                        window.location.href = '/vote';
                    }
                }, 800);
            } else {
                showMessage('errorMessage', data.message || 'Login failed', 'error');
            }
        } catch (error) {
            console.error('Login error:', error);
            showMessage('errorMessage', 'Network error. Please try again.', 'error');
        }
    });
}

// Register Form
const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const voterId = document.getElementById('voterId').value;
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        
        // Validate passwords match
        if (password !== confirmPassword) {
            showMessage('errorMessage', 'Passwords do not match!', 'error');
            return;
        }
        
        // Validate password strength
        if (password.length < 6) {
            showMessage('errorMessage', 'Password must be at least 6 characters long!', 'error');
            return;
        }
        
        try {
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ voterId, password })
            });
            
            const data = await response.json();
            
            if (data.success) {
                showMessage('successMessage', 'Registration successful! Redirecting to login...', 'success');
                setTimeout(() => {
                    window.location.href = '/login';
                }, 2000);
            } else {
                showMessage('errorMessage', data.message || 'Registration failed', 'error');
            }
        } catch (error) {
            showMessage('errorMessage', 'Network error. Please try again.', 'error');
        }
    });
}

function showMessage(elementId, message, type) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = message;
        element.style.display = 'block';
        setTimeout(() => {
            element.style.display = 'none';
        }, 5000);
    }
}
