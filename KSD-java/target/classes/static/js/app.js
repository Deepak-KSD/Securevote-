// Common utility functions
const API_BASE = '/api';

// Check authentication status
async function checkAuth() {
    try {
        const response = await fetch(`${API_BASE}/auth/session`);
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error checking auth:', error);
        return { authenticated: false };
    }
}

// Logout function
async function logout() {
    try {
        console.log('Logging out...');
        const response = await fetch(`${API_BASE}/auth/logout`, { 
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'same-origin'
        });
        console.log('Logout response:', response.status);
    } catch (error) {
        console.error('Error logging out:', error);
    } finally {
        // Clear session storage
        sessionStorage.clear();
        // Always redirect
        window.location.href = '/';
    }
}

// Show message
function showMessage(elementId, message, type = 'error') {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = message;
        element.className = type === 'error' ? 'error-message' : 'success-message';
        element.style.display = 'block';
        setTimeout(() => {
            element.style.display = 'none';
        }, 5000);
    }
}

// Initialize logout button if exists
document.addEventListener('DOMContentLoaded', () => {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
});
