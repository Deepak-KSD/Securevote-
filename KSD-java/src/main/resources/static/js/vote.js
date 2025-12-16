// Secure Voting System - Enhanced Voting Interface

let selectedCandidate = null;
let candidates = [];
let sessionTimeout = null;
const SESSION_DURATION = 30 * 60 * 1000; // 30 minutes
const WARNING_TIME = 5 * 60 * 1000; // Warn at 5 minutes remaining

// Check authentication and initialize on page load
document.addEventListener('DOMContentLoaded', async () => {
    const authData = await checkAuth();
    
    if (!authData.authenticated) {
        window.location.href = '/login';
        return;
    }
    
    // Initialize user info
    initializeUserInfo(authData);
    
    // Show admin link if admin
    if (authData.role === 'ADMIN') {
        const adminLink = document.getElementById('adminLink');
        if (adminLink) adminLink.style.display = 'block';
    }
    
    // Start session timer
    startSessionTimer();
    
    // Check if already voted
    if (authData.hasVoted) {
        showAlreadyVoted();
        return;
    }
    
    // Show welcome section
    document.getElementById('welcomeSection').style.display = 'block';
    document.getElementById('votingMain').style.display = 'block';
    
    // Load candidates
    await loadCandidates();
    
    // Setup event listeners
    setupEventListeners();
});

// Initialize user information display
function initializeUserInfo(authData) {
    const voterIdMasked = maskVoterId(authData.voterId);
    document.getElementById('userInfo').textContent = `Voter: ${authData.voterId}`;
    document.getElementById('voterIdDisplay').textContent = voterIdMasked;
}

// Mask voter ID for anonymity (show only last 4 chars)
function maskVoterId(voterId) {
    if (voterId.length <= 4) return voterId;
    const visible = voterId.slice(-4);
    const masked = '*'.repeat(voterId.length - 4);
    return masked + visible;
}

// Session Timer
function startSessionTimer() {
    let timeLeft = SESSION_DURATION;
    const timerElement = document.getElementById('sessionTimer');
    
    const updateTimer = () => {
        const minutes = Math.floor(timeLeft / 60000);
        const seconds = Math.floor((timeLeft % 60000) / 1000);
        
        timerElement.textContent = `⏱️ Session: ${minutes}:${seconds.toString().padStart(2, '0')}`;
        
        if (timeLeft <= WARNING_TIME) {
            timerElement.classList.add('warning');
        }
        
        if (timeLeft <= 0) {
            clearInterval(sessionTimeout);
            alert('Session expired. Please log in again.');
            logout();
        }
        
        timeLeft -= 1000;
    };
    
    updateTimer();
    sessionTimeout = setInterval(updateTimer, 1000);
}

// Load candidates from API
async function loadCandidates() {
    try {
        const response = await fetch('/api/voting/candidates');
        candidates = await response.json();
        
        const container = document.getElementById('candidatesContainer');
        container.innerHTML = '';
        
        candidates.forEach((candidate, index) => {
            const card = createCandidateCard(candidate, index);
            container.appendChild(card);
        });
    } catch (error) {
        showMessage('errorMessage', 'Failed to load candidates. Please refresh the page.', 'error');
    }
}

// Create candidate card with ARIA support
function createCandidateCard(candidate, index) {
    const card = document.createElement('div');
    card.className = 'candidate-card';
    card.setAttribute('role', 'radio');
    card.setAttribute('aria-checked', 'false');
    card.setAttribute('aria-labelledby', `candidate-name-${candidate.id}`);
    card.setAttribute('tabindex', '0');
    card.dataset.candidateId = candidate.id;
    
    const initials = candidate.name.split(' ').map(n => n[0]).join('');
    
    card.innerHTML = `
        <div class="candidate-header">
            <div class="candidate-avatar" aria-hidden="true">${initials}</div>
            <div class="candidate-name" id="candidate-name-${candidate.id}">${candidate.name}</div>
            <div class="candidate-party">${candidate.party}</div>
        </div>
        <div class="candidate-description">${candidate.description || 'Dedicated to serving the community with integrity and vision.'}</div>
        <button class="btn btn-primary btn-block" aria-label="Select ${candidate.name}">
            Select This Candidate
        </button>
    `;
    
    // Click handler
    card.addEventListener('click', (e) => {
        e.preventDefault();
        selectCandidate(candidate);
    });
    
    // Keyboard support
    card.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            selectCandidate(candidate);
        }
    });
    
    return card;
}

// Select candidate
function selectCandidate(candidate) {
    selectedCandidate = candidate;
    
    // Update visual selection
    document.querySelectorAll('.candidate-card').forEach(card => {
        card.classList.remove('selected');
        card.setAttribute('aria-checked', 'false');
    });
    
    const selectedCard = document.querySelector(`[data-candidate-id="${candidate.id}"]`);
    if (selectedCard) {
        selectedCard.classList.add('selected');
        selectedCard.setAttribute('aria-checked', 'true');
    }
    
    // Enable review button
    document.getElementById('reviewVoteBtn').disabled = false;
    
    // Announce selection for screen readers
    announceForScreenReader(`Selected ${candidate.name} from ${candidate.party}`);
}

// Setup all event listeners
function setupEventListeners() {
    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            console.log('Logout button clicked');
            logout();
        });
        console.log('Logout button event listener attached');
    } else {
        console.error('Logout button not found!');
    }
    
    // Other event listeners with safety checks
    const reviewBtn = document.getElementById('reviewVoteBtn');
    if (reviewBtn) reviewBtn.addEventListener('click', showReviewScreen);
    
    const backBtn = document.getElementById('backToSelectBtn');
    if (backBtn) backBtn.addEventListener('click', backToSelection);
    
    const submitBtn = document.getElementById('submitVoteBtn');
    if (submitBtn) submitBtn.addEventListener('click', showFinalConfirmation);
    
    const cancelBtn = document.getElementById('cancelVote');
    if (cancelBtn) cancelBtn.addEventListener('click', hideConfirmModal);
    
    const confirmBtn = document.getElementById('confirmVote');
    if (confirmBtn) confirmBtn.addEventListener('click', submitVote);
    
    const copyBtn = document.getElementById('copyCodeBtn');
    if (copyBtn) copyBtn.addEventListener('click', copyVerificationCode);
    document.getElementById('printReceiptBtn')?.addEventListener('click', printReceipt);
}

// Show review screen
function showReviewScreen() {
    if (!selectedCandidate) return;
    
    document.getElementById('ballotSection').style.display = 'none';
    document.getElementById('reviewSection').style.display = 'block';
    updateProgress('review');
    
    const reviewContent = document.getElementById('reviewContent');
    const initials = selectedCandidate.name.split(' ').map(n => n[0]).join('');
    
    reviewContent.innerHTML = `
        <div class="review-candidate-card">
            <div class="candidate-avatar">${initials}</div>
            <div class="review-candidate-info">
                <h3>${selectedCandidate.name}</h3>
                <div class="party">${selectedCandidate.party}</div>
                <div class="description">${selectedCandidate.description || 'Dedicated to serving the community with integrity and vision.'}</div>
            </div>
        </div>
    `;
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function backToSelection() {
    document.getElementById('reviewSection').style.display = 'none';
    document.getElementById('ballotSection').style.display = 'block';
    updateProgress('select');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showFinalConfirmation() {
    const modal = document.getElementById('confirmModal');
    const confirmDiv = document.getElementById('candidateConfirm');
    const initials = selectedCandidate.name.split(' ').map(n => n[0]).join('');
    
    confirmDiv.innerHTML = `
        <div class="review-candidate-card" style="margin: 20px 0;">
            <div class="candidate-avatar" style="width: 70px; height: 70px; font-size: 1.8rem;">${initials}</div>
            <div class="review-candidate-info">
                <h3 style="font-size: 1.5rem; margin-bottom: 5px;">${selectedCandidate.name}</h3>
                <div class="party" style="font-size: 1.1rem;">${selectedCandidate.party}</div>
            </div>
        </div>
    `;
    
    modal.style.display = 'flex';
    updateProgress('confirm');
    document.getElementById('cancelVote').focus();
}

function hideConfirmModal() {
    document.getElementById('confirmModal').style.display = 'none';
    updateProgress('review');
}

async function submitVote() {
    if (!selectedCandidate) return;
    
    document.getElementById('confirmVote').disabled = true;
    document.getElementById('cancelVote').disabled = true;
    
    try {
        const response = await fetch('/api/voting/cast', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ candidateId: selectedCandidate.id })
        });
        
        const result = await response.json();
        
        if (result.success) {
            document.getElementById('confirmModal').style.display = 'none';
            showReceipt(result.receipt);
        } else {
            throw new Error(result.message || 'Failed to cast vote');
        }
    } catch (error) {
        showMessage('errorMessage', error.message, 'error');
        document.getElementById('confirmVote').disabled = false;
        document.getElementById('cancelVote').disabled = false;
    }
}

function showReceipt(receipt) {
    document.getElementById('welcomeSection').style.display = 'none';
    document.getElementById('ballotSection').style.display = 'none';
    document.getElementById('reviewSection').style.display = 'none';
    document.getElementById('receiptSection').style.display = 'block';
    
    updateProgress('receipt');
    
    document.getElementById('verificationCodeText').value = receipt.verificationCode;
    document.getElementById('receiptTimestamp').textContent = formatTimestamp(receipt.timestamp);
    document.getElementById('receiptHash').textContent = receipt.receiptHash;
    
    if (sessionTimeout) clearInterval(sessionTimeout);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    announceForScreenReader('Vote successfully recorded. Your verification code has been generated.');
}

function copyVerificationCode() {
    const codeInput = document.getElementById('verificationCodeText');
    codeInput.select();
    codeInput.setSelectionRange(0, 99999);
    
    try {
        document.execCommand('copy');
        const btn = document.getElementById('copyCodeBtn');
        const originalText = btn.textContent;
        btn.textContent = '✓ Copied!';
        btn.style.background = 'var(--success-color)';
        setTimeout(() => {
            btn.textContent = originalText;
            btn.style.background = '';
        }, 2000);
        announceForScreenReader('Verification code copied to clipboard');
    } catch (err) {
        alert('Failed to copy code. Please copy it manually.');
    }
}

function printReceipt() {
    window.print();
}

function updateProgress(step) {
    document.querySelectorAll('.progress-step').forEach(el => {
        el.classList.remove('active', 'completed');
    });
    
    const steps = ['select', 'review', 'confirm', 'receipt'];
    const currentIndex = steps.indexOf(step);
    
    steps.forEach((s, index) => {
        const stepEl = document.querySelector(`[data-step="${s}"]`);
        if (stepEl) {
            if (index < currentIndex) stepEl.classList.add('completed');
            else if (index === currentIndex) stepEl.classList.add('active');
        }
    });
}

function showAlreadyVoted() {
    document.getElementById('welcomeSection').style.display = 'none';
    document.getElementById('votingMain').style.display = 'none';
    document.getElementById('votedMessage').style.display = 'block';
    if (sessionTimeout) clearInterval(sessionTimeout);
}

function formatTimestamp(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
        year: 'numeric', month: 'long', day: 'numeric',
        hour: '2-digit', minute: '2-digit', second: '2-digit'
    });
}

function announceForScreenReader(message) {
    const announcement = document.createElement('div');
    announcement.setAttribute('role', 'status');
    announcement.setAttribute('aria-live', 'polite');
    announcement.className = 'visually-hidden';
    announcement.textContent = message;
    document.body.appendChild(announcement);
    setTimeout(() => document.body.removeChild(announcement), 1000);
}

function showMessage(elementId, message, type) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = message;
        element.className = type === 'error' ? 'error-message' : 'success-message';
        element.style.display = 'block';
        setTimeout(() => element.style.display = 'none', 5000);
    }
}

async function checkAuth() {
    try {
        const response = await fetch('/api/auth/session');
        return await response.json();
    } catch (error) {
        return { authenticated: false };
    }
}

async function logout() {
    try {
        console.log('Logging out...');
        const response = await fetch('/api/auth/logout', { 
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'same-origin'
        });
        console.log('Logout response:', response.status);
    } catch (error) {
        console.error('Logout error:', error);
    } finally {
        // Clear session timeout
        if (sessionTimeout) {
            clearInterval(sessionTimeout);
        }
        // Clear any local session data
        sessionStorage.clear();
        // Redirect to home
        window.location.href = '/';
    }
}
