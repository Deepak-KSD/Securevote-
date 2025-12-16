// Enhanced Admin Panel JavaScript with Modern Features
// SecureVote Election Management System

// ============================================================================
// STATE MANAGEMENT
// ============================================================================

let currentSection = 'dashboard';
let currentCandidates = [];
let currentVoters = [];
let auditLogs = [];
let sessionStartTime = Date.now();
let editingCandidateId = null;

// ============================================================================
// INITIALIZATION
// ============================================================================

document.addEventListener('DOMContentLoaded', async () => {
    try {
        console.log('=== Enhanced Admin Panel Initialization ===');
        
        // Check authentication
        const authData = await authenticateAdmin();
        
        if (!authData || !authData.authenticated || authData.role !== 'ADMIN') {
            console.error('Authentication failed');
            window.location.href = '/login';
            return;
        }
        
        console.log('Admin authenticated:', authData.voterId);
        
        // Initialize UI
        initializeUI(authData);
        
        // Setup event listeners
        setupEventListeners();
        
        // Load initial data
        await loadDashboardData();
        
        // Hide loading screen
        document.getElementById('loadingScreen').style.display = 'none';
        document.getElementById('mainContent').style.display = 'flex';
        
        // Start session timer
        startSessionTimer();
        
        // Log admin login
        logAuditEvent('LOGIN', 'Admin logged in', authData.voterId);
        
        console.log('Admin panel loaded successfully');
        
    } catch (error) {
        console.error('Error initializing admin panel:', error);
        showError('Failed to load admin panel. Please refresh the page.');
    }
});

// ============================================================================
// AUTHENTICATION
// ============================================================================

async function authenticateAdmin() {
    try {
        const justLoggedIn = sessionStorage.getItem('justLoggedIn');
        const expectedRole = sessionStorage.getItem('userRole');
        const voterId = sessionStorage.getItem('voterId');
        
        if (justLoggedIn === 'true' && expectedRole === 'ADMIN') {
            sessionStorage.removeItem('justLoggedIn');
            sessionStorage.removeItem('userRole');
            
            // Return immediate auth data but verify in background
            setTimeout(async () => {
                const verified = await checkAuth();
                if (!verified || !verified.authenticated || verified.role !== 'ADMIN') {
                    showError('Session expired. Please login again.');
                    setTimeout(() => window.location.href = '/login', 2000);
                }
            }, 3000);
            
            return {
                authenticated: true,
                role: 'ADMIN',
                voterId: voterId || 'admin'
            };
        }
        
        return await checkAuth();
    } catch (error) {
        console.error('Authentication error:', error);
        return null;
    }
}

async function checkAuth() {
    try {
        const response = await fetch('/api/auth/session', {
            credentials: 'same-origin',
            cache: 'no-cache'
        });
        
        if (!response.ok) {
            return null;
        }
        
        return await response.json();
    } catch (error) {
        console.error('Auth check error:', error);
        return null;
    }
}

// ============================================================================
// UI INITIALIZATION
// ============================================================================

function initializeUI(authData) {
    // Set admin info
    const adminName = document.getElementById('adminName');
    const adminAvatar = document.getElementById('adminAvatar');
    
    if (adminName) {
        adminName.textContent = authData.voterId;
    }
    
    if (adminAvatar) {
        adminAvatar.textContent = authData.voterId.charAt(0).toUpperCase();
    }
}

function setupEventListeners() {
    // Sidebar navigation
    document.querySelectorAll('.sidebar-nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            const section = e.currentTarget.dataset.section;
            if (section) {
                switchSection(section);
            }
        });
    });
    
    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
    
    // Add Candidate Button & Modal
    const addCandidateBtn = document.getElementById('addCandidateBtn');
    if (addCandidateBtn) {
        addCandidateBtn.addEventListener('click', openAddCandidateModal);
    }
    
    const candidateForm = document.getElementById('candidateForm');
    if (candidateForm) {
        candidateForm.addEventListener('submit', handleCandidateSubmit);
    }
    
    const cancelCandidateBtn = document.getElementById('cancelCandidateBtn');
    if (cancelCandidateBtn) {
        cancelCandidateBtn.addEventListener('click', closeModal);
    }
    
    // Add Voter Button & Modal
    const addVoterBtn = document.getElementById('addVoterBtn');
    if (addVoterBtn) {
        addVoterBtn.addEventListener('click', openAddVoterModal);
    }
    
    const voterForm = document.getElementById('voterForm');
    if (voterForm) {
        voterForm.addEventListener('submit', handleVoterSubmit);
    }
    
    const cancelVoterBtn = document.getElementById('cancelVoterBtn');
    if (cancelVoterBtn) {
        cancelVoterBtn.addEventListener('click', closeModal);
    }
    
    // Delete Confirmation Modal
    const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
    if (cancelDeleteBtn) {
        cancelDeleteBtn.addEventListener('click', closeDeleteModal);
    }
    
    // Reset System Button
    const resetSystemBtn = document.getElementById('resetSystemBtn');
    if (resetSystemBtn) {
        resetSystemBtn.addEventListener('click', confirmResetSystem);
    }
    
    // Search and Filter
    const candidateSearch = document.getElementById('candidateSearch');
    if (candidateSearch) {
        candidateSearch.addEventListener('input', filterCandidates);
    }
    
    const voterSearch = document.getElementById('voterSearch');
    if (voterSearch) {
        voterSearch.addEventListener('input', filterVoters);
    }
    
    const candidateFilter = document.getElementById('candidateFilter');
    if (candidateFilter) {
        candidateFilter.addEventListener('change', filterCandidates);
    }
    
    const voterFilter = document.getElementById('voterFilter');
    if (voterFilter) {
        voterFilter.addEventListener('change', filterVoters);
    }
    
    // Close modals on overlay click
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                closeModal();
            }
        });
    });
}

// ============================================================================
// SECTION NAVIGATION
// ============================================================================

function switchSection(section) {
    currentSection = section;
    
    // Update sidebar active state
    document.querySelectorAll('.sidebar-nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.dataset.section === section) {
            link.classList.add('active');
        }
    });
    
    // Hide all sections
    document.querySelectorAll('.content-section').forEach(sec => {
        sec.style.display = 'none';
    });
    
    // Show selected section
    const sectionElement = document.getElementById(`${section}Section`);
    if (sectionElement) {
        sectionElement.style.display = 'block';
    }
    
    // Update page title
    const titles = {
        dashboard: 'Dashboard Overview',
        candidates: 'Candidate Management',
        voters: 'Voter Management',
        results: 'Results & Analytics',
        audit: 'Audit Logs'
    };
    
    document.getElementById('pageTitle').textContent = titles[section] || section;
    document.getElementById('breadcrumb').textContent = titles[section] || section;
    
    // Load section data
    loadSectionData(section);
}

async function loadSectionData(section) {
    switch (section) {
        case 'dashboard':
            await loadDashboardData();
            break;
        case 'candidates':
            await loadCandidates();
            break;
        case 'voters':
            await loadVoters();
            break;
        case 'results':
            await loadResults();
            break;
        case 'audit':
            renderAuditLogs();
            break;
    }
}

// ============================================================================
// DASHBOARD
// ============================================================================

async function loadDashboardData() {
    try {
        // Load all data in parallel
        const [candidatesData, votersData, resultsData] = await Promise.all([
            fetch('/api/voting/candidates').then(r => r.json()),
            fetch('/api/admin/voters').then(r => r.json()),
            fetch('/api/voting/results').then(r => r.json())
        ]);
        
        // Update statistics
        updateDashboardStats(candidatesData, votersData, resultsData);
        
        // Update recent activity
        renderRecentActivity();
        
    } catch (error) {
        console.error('Error loading dashboard:', error);
    }
}

function updateDashboardStats(candidates, voters, results) {
    // Total Candidates
    document.getElementById('totalCandidates').textContent = candidates.length;
    
    // Total Voters
    document.getElementById('totalVoters').textContent = voters.length;
    
    // Total Votes
    const votedCount = voters.filter(v => v.hasVoted).length;
    document.getElementById('totalVotes').textContent = votedCount;
    
    // Voter Turnout
    const turnout = voters.length > 0 ? ((votedCount / voters.length) * 100).toFixed(1) : 0;
    document.getElementById('voterTurnout').textContent = `${turnout}%`;
}

function renderRecentActivity() {
    const container = document.getElementById('recentActivity');
    
    if (auditLogs.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📋</div>
                <div class="empty-state-title">No Recent Activity</div>
                <div class="empty-state-text">Administrative actions will appear here</div>
            </div>
        `;
        return;
    }
    
    const recentLogs = auditLogs.slice(-10).reverse();
    
    let html = '<div style="space-y: 12px;">';
    recentLogs.forEach(log => {
        html += `
            <div style="padding: 16px; background: #0f172a; border-radius: 8px; border: 1px solid #334155; margin-bottom: 12px;">
                <div style="display: flex; justify-content: space-between; align-items: start;">
                    <div>
                        <div style="color: #f1f5f9; font-weight: 600;">${log.action}</div>
                        <div style="color: #94a3b8; font-size: 0.9rem; margin-top: 4px;">${log.details}</div>
                        <div style="color: #64748b; font-size: 0.8rem; margin-top: 8px;">
                            ${log.adminUser} • ${formatTimestamp(log.timestamp)}
                        </div>
                    </div>
                    <span class="badge badge-info">${log.type}</span>
                </div>
            </div>
        `;
    });
    html += '</div>';
    
    container.innerHTML = html;
}

// ============================================================================
// CANDIDATES MANAGEMENT
// ============================================================================

async function loadCandidates() {
    try {
        const response = await fetch('/api/voting/candidates');
        currentCandidates = await response.json();
        renderCandidatesTable(currentCandidates);
    } catch (error) {
        console.error('Error loading candidates:', error);
        showError('Failed to load candidates');
    }
}

function renderCandidatesTable(candidates) {
    const tbody = document.getElementById('candidatesTableBody');
    
    if (candidates.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; padding: 60px;">
                    <div class="empty-state">
                        <div class="empty-state-icon">👥</div>
                        <div class="empty-state-title">No Candidates Yet</div>
                        <div class="empty-state-text">Click "Add New Candidate" to get started</div>
                    </div>
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = candidates.map(candidate => {
        const initials = candidate.name.split(' ').map(n => n[0]).join('');
        const photoHtml = candidate.imageUrl 
            ? `<img src="${candidate.imageUrl}" class="candidate-photo" alt="${candidate.name}">` 
            : `<div class="candidate-photo-placeholder">${initials}</div>`;
        
        return `
            <tr>
                <td>${candidate.id}</td>
                <td>${photoHtml}</td>
                <td style="font-weight: 600;">${candidate.name}</td>
                <td>${candidate.party}</td>
                <td><span class="badge badge-info">${candidate.voteCount}</span></td>
                <td><span class="badge badge-success">Active</span></td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-icon btn-edit" onclick="editCandidate(${candidate.id})" title="Edit">
                            ✏️
                        </button>
                        <button class="btn-icon btn-delete" onclick="confirmDeleteCandidate(${candidate.id})" title="Delete">
                            🗑️
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

function filterCandidates() {
    const searchTerm = document.getElementById('candidateSearch').value.toLowerCase();
    const filterValue = document.getElementById('candidateFilter').value;
    
    let filtered = currentCandidates.filter(candidate => {
        const matchesSearch = candidate.name.toLowerCase().includes(searchTerm) ||
                            candidate.party.toLowerCase().includes(searchTerm);
        return matchesSearch;
    });
    
    renderCandidatesTable(filtered);
}

function openAddCandidateModal() {
    editingCandidateId = null;
    document.getElementById('candidateModalTitle').textContent = 'Add New Candidate';
    document.getElementById('candidateForm').reset();
    document.getElementById('candidateId').value = '';
    document.getElementById('candidateModal').classList.add('active');
}

function editCandidate(id) {
    const candidate = currentCandidates.find(c => c.id === id);
    if (!candidate) return;
    
    editingCandidateId = id;
    document.getElementById('candidateModalTitle').textContent = 'Edit Candidate';
    document.getElementById('candidateId').value = id;
    document.getElementById('candidateName').value = candidate.name;
    document.getElementById('candidateParty').value = candidate.party;
    document.getElementById('candidateDescription').value = candidate.description || '';
    document.getElementById('candidateModal').classList.add('active');
}

async function handleCandidateSubmit(e) {
    e.preventDefault();
    
    const name = document.getElementById('candidateName').value.trim();
    const party = document.getElementById('candidateParty').value.trim();
    const description = document.getElementById('candidateDescription').value.trim();
    
    // Validation
    if (name.length < 3) {
        showError('Candidate name must be at least 3 characters');
        return;
    }
    
    if (party.length < 2) {
        showError('Party name must be at least 2 characters');
        return;
    }
    
    if (description.length < 10) {
        showError('Description must be at least 10 characters');
        return;
    }
    
    try {
        const response = await fetch('/api/admin/candidates', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify({ name, party, description })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showSuccess('Candidate added successfully!');
            closeModal();
            await loadCandidates();
            await loadDashboardData();
            logAuditEvent('ADD_CANDIDATE', `Added candidate: ${name}`, sessionStorage.getItem('voterId') || 'admin');
        } else {
            showError(data.message || 'Failed to add candidate');
        }
    } catch (error) {
        console.error('Error adding candidate:', error);
        showError('Network error. Please try again.');
    }
}

function confirmDeleteCandidate(id) {
    const candidate = currentCandidates.find(c => c.id === id);
    if (!candidate) return;
    
    document.getElementById('deleteMessage').textContent = 
        `Are you sure you want to delete "${candidate.name}"? This action cannot be undone.`;
    
    const confirmBtn = document.getElementById('confirmDeleteBtn');
    confirmBtn.onclick = () => deleteCandidate(id);
    
    document.getElementById('deleteModal').classList.add('active');
}

async function deleteCandidate(id) {
    try {
        const response = await fetch(`/api/admin/candidates/${id}`, {
            method: 'DELETE',
            credentials: 'same-origin'
        });
        
        const data = await response.json();
        
        if (data.success) {
            showSuccess('Candidate deleted successfully!');
            closeDeleteModal();
            await loadCandidates();
            await loadDashboardData();
            logAuditEvent('DELETE_CANDIDATE', `Deleted candidate ID: ${id}`, sessionStorage.getItem('voterId') || 'admin');
        } else {
            showError(data.message || 'Failed to delete candidate');
        }
    } catch (error) {
        console.error('Error deleting candidate:', error);
        showError('Network error. Please try again.');
    }
}

// ============================================================================
// VOTERS MANAGEMENT
// ============================================================================

async function loadVoters() {
    try {
        const response = await fetch('/api/admin/voters');
        currentVoters = await response.json();
        renderVotersTable(currentVoters);
    } catch (error) {
        console.error('Error loading voters:', error);
        showError('Failed to load voters');
    }
}

function renderVotersTable(voters) {
    const tbody = document.getElementById('votersTableBody');
    
    if (voters.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align: center; padding: 60px;">
                    <div class="empty-state">
                        <div class="empty-state-icon">🎫</div>
                        <div class="empty-state-title">No Voters Registered</div>
                        <div class="empty-state-text">Click "Register New Voter" to get started</div>
                    </div>
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = voters.map(voter => {
        const statusBadge = voter.hasVoted 
            ? '<span class="badge badge-success">✓ Voted</span>'
            : '<span class="badge badge-warning">Not Voted</span>';
        
        const votedAt = voter.votedAt 
            ? formatTimestamp(voter.votedAt)
            : '<span style="color: #64748b;">—</span>';
        
        const deleteBtn = voter.role !== 'ADMIN' 
            ? `<button class="btn-icon btn-delete" onclick="confirmDeleteVoter('${voter.voterId}')" title="Delete">🗑️</button>`
            : '<span style="color: #64748b; font-size: 0.85rem;">Protected</span>';
        
        return `
            <tr>
                <td style="font-weight: 600; font-family: monospace;">${voter.voterId}</td>
                <td>${formatTimestamp(voter.registeredAt)}</td>
                <td>${statusBadge}</td>
                <td>${votedAt}</td>
                <td>
                    <div class="action-buttons">
                        ${deleteBtn}
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

function filterVoters() {
    const searchTerm = document.getElementById('voterSearch').value.toLowerCase();
    const filterValue = document.getElementById('voterFilter').value;
    
    let filtered = currentVoters.filter(voter => {
        const matchesSearch = voter.voterId.toLowerCase().includes(searchTerm);
        
        if (filterValue === 'voted') return matchesSearch && voter.hasVoted;
        if (filterValue === 'not-voted') return matchesSearch && !voter.hasVoted;
        if (filterValue === 'active') return matchesSearch && voter.role !== 'ADMIN';
        
        return matchesSearch;
    });
    
    renderVotersTable(filtered);
}

function openAddVoterModal() {
    document.getElementById('voterForm').reset();
    document.getElementById('voterModal').classList.add('active');
}

async function handleVoterSubmit(e) {
    e.preventDefault();
    
    const voterId = document.getElementById('voterIdNew').value.trim();
    const password = document.getElementById('voterPassword').value;
    
    // Validation
    if (voterId.length < 3) {
        showError('Voter ID must be at least 3 characters');
        return;
    }
    
    if (password.length < 6) {
        showError('Password must be at least 6 characters');
        return;
    }
    
    try {
        const response = await fetch('/api/admin/voters', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify({ voterId, password })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showSuccess('Voter registered successfully!');
            closeModal();
            await loadVoters();
            await loadDashboardData();
            logAuditEvent('ADD_VOTER', `Registered voter: ${voterId}`, sessionStorage.getItem('voterId') || 'admin');
        } else {
            showError(data.message || 'Failed to register voter');
        }
    } catch (error) {
        console.error('Error registering voter:', error);
        showError('Network error. Please try again.');
    }
}

function confirmDeleteVoter(voterId) {
    document.getElementById('deleteMessage').textContent = 
        `Are you sure you want to delete voter "${voterId}"? This action cannot be undone.`;
    
    const confirmBtn = document.getElementById('confirmDeleteBtn');
    confirmBtn.onclick = () => deleteVoter(voterId);
    
    document.getElementById('deleteModal').classList.add('active');
}

async function deleteVoter(voterId) {
    try {
        const response = await fetch(`/api/admin/voters/${voterId}`, {
            method: 'DELETE',
            credentials: 'same-origin'
        });
        
        const data = await response.json();
        
        if (data.success) {
            showSuccess('Voter deleted successfully!');
            closeDeleteModal();
            await loadVoters();
            await loadDashboardData();
            logAuditEvent('DELETE_VOTER', `Deleted voter: ${voterId}`, sessionStorage.getItem('voterId') || 'admin');
        } else {
            showError(data.message || 'Failed to delete voter');
        }
    } catch (error) {
        console.error('Error deleting voter:', error);
        showError('Network error. Please try again.');
    }
}

// ============================================================================
// RESULTS & ANALYTICS
// ============================================================================

async function loadResults() {
    try {
        const response = await fetch('/api/voting/results');
        const data = await response.json();
        renderResults(data);
    } catch (error) {
        console.error('Error loading results:', error);
        showError('Failed to load results');
    }
}

function renderResults(data) {
    const container = document.getElementById('resultsContent');
    const { candidates, totalVotes } = data;
    
    if (candidates.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📊</div>
                <div class="empty-state-title">No Results Available</div>
                <div class="empty-state-text">Results will appear once candidates receive votes</div>
            </div>
        `;
        return;
    }
    
    // Sort by votes
    const sorted = [...candidates].sort((a, b) => b.voteCount - a.voteCount);
    
    let html = '<div style="display: grid; gap: 24px;">';
    
    sorted.forEach((candidate, index) => {
        const percentage = totalVotes > 0 ? ((candidate.voteCount / totalVotes) * 100).toFixed(1) : 0;
        const initials = candidate.name.split(' ').map(n => n[0]).join('');
        const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '';
        
        html += `
            <div style="background: #0f172a; padding: 24px; border-radius: 12px; border: 1px solid #334155;">
                <div style="display: flex; gap: 20px; align-items: center;">
                    <div style="font-size: 2rem;">${medal}</div>
                    <div class="candidate-photo-placeholder" style="width: 60px; height: 60px; font-size: 1.5rem;">
                        ${initials}
                    </div>
                    <div style="flex: 1;">
                        <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 12px;">
                            <div>
                                <h3 style="color: #f1f5f9; font-size: 1.3rem; margin-bottom: 4px;">${candidate.name}</h3>
                                <p style="color: #94a3b8; font-size: 0.95rem;">${candidate.party}</p>
                            </div>
                            <div style="text-align: right;">
                                <div style="font-size: 2rem; font-weight: 700; color: #6366f1;">${candidate.voteCount}</div>
                                <div style="color: #64748b; font-size: 0.9rem;">votes</div>
                            </div>
                        </div>
                        <div style="background: #1e293b; height: 12px; border-radius: 6px; overflow: hidden;">
                            <div style="background: linear-gradient(90deg, #6366f1, #8b5cf6); height: 100%; width: ${percentage}%; transition: width 0.5s;"></div>
                        </div>
                        <div style="text-align: right; margin-top: 8px; color: #94a3b8; font-size: 0.9rem;">
                            ${percentage}% of total votes
                        </div>
                    </div>
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    
    // Add summary stats
    html += `
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-top: 30px;">
            <div style="background: #0f172a; padding: 20px; border-radius: 12px; border: 1px solid #334155; text-align: center;">
                <div style="color: #64748b; font-size: 0.85rem; margin-bottom: 8px;">Total Votes Cast</div>
                <div style="color: #f1f5f9; font-size: 2rem; font-weight: 700;">${totalVotes}</div>
            </div>
            <div style="background: #0f172a; padding: 20px; border-radius: 12px; border: 1px solid #334155; text-align: center;">
                <div style="color: #64748b; font-size: 0.85rem; margin-bottom: 8px;">Total Candidates</div>
                <div style="color: #f1f5f9; font-size: 2rem; font-weight: 700;">${candidates.length}</div>
            </div>
            <div style="background: #0f172a; padding: 20px; border-radius: 12px; border: 1px solid #334155; text-align: center;">
                <div style="color: #64748b; font-size: 0.85rem; margin-bottom: 8px;">Leading Candidate</div>
                <div style="color: #f1f5f9; font-size: 1.2rem; font-weight: 700;">${sorted[0]?.name || 'N/A'}</div>
            </div>
        </div>
    `;
    
    container.innerHTML = html;
}

// ============================================================================
// AUDIT LOGS
// ============================================================================

function logAuditEvent(action, details, adminUser) {
    const logEntry = {
        timestamp: new Date().toISOString(),
        action: action,
        details: details,
        adminUser: adminUser,
        type: action.includes('CANDIDATE') ? 'Candidate' : action.includes('VOTER') ? 'Voter' : 'System',
        ipAddress: '127.0.0.1' // In production, get from server
    };
    
    auditLogs.push(logEntry);
    
    // Keep only last 100 logs
    if (auditLogs.length > 100) {
        auditLogs = auditLogs.slice(-100);
    }
}

function renderAuditLogs() {
    const tbody = document.getElementById('auditLogsBody');
    
    if (auditLogs.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align: center; padding: 60px; color: #64748b;">
                    <div>📋</div>
                    <div style="margin-top: 10px;">No audit logs yet</div>
                    <div style="font-size: 0.9rem; margin-top: 5px; opacity: 0.7;">Actions will be logged here</div>
                </td>
            </tr>
        `;
        return;
    }
    
    const logs = [...auditLogs].reverse();
    
    tbody.innerHTML = logs.map(log => `
        <tr>
            <td style="font-family: monospace; font-size: 0.85rem;">${formatTimestamp(log.timestamp)}</td>
            <td style="font-weight: 600;">${log.adminUser}</td>
            <td><span class="badge badge-info">${log.action}</span></td>
            <td>${log.details}</td>
            <td style="font-family: monospace; font-size: 0.85rem; color: #94a3b8;">${log.ipAddress}</td>
        </tr>
    `).join('');
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

function closeModal() {
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.classList.remove('active');
    });
}

function closeDeleteModal() {
    document.getElementById('deleteModal').classList.remove('active');
}

function formatTimestamp(timestamp) {
    if (!timestamp) return '—';
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function startSessionTimer() {
    setInterval(() => {
        const elapsed = Math.floor((Date.now() - sessionStartTime) / 1000);
        const minutes = Math.floor(elapsed / 60);
        const seconds = elapsed % 60;
        
        const timerElement = document.getElementById('sessionTimer');
        if (timerElement) {
            timerElement.textContent = `⏱️ Session: ${minutes}m ${seconds}s`;
        }
    }, 1000);
}

// ============================================================================
// NOTIFICATIONS
// ============================================================================

function showSuccess(message) {
    showNotification(message, 'success');
}

function showError(message) {
    showNotification(message, 'error');
}

function showNotification(message, type) {
    const container = document.getElementById('messageContainer');
    
    const notification = document.createElement('div');
    notification.style.cssText = `
        padding: 16px 24px;
        border-radius: 8px;
        margin-bottom: 12px;
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
        display: flex;
        align-items: center;
        gap: 12px;
        animation: slideIn 0.3s ease;
        font-size: 0.95rem;
        font-weight: 500;
    `;
    
    if (type === 'success') {
        notification.style.background = 'rgba(16, 185, 129, 0.2)';
        notification.style.border = '1px solid rgba(16, 185, 129, 0.5)';
        notification.style.color = '#10b981';
        notification.innerHTML = `<span style="font-size: 1.2rem;">✓</span> ${message}`;
    } else {
        notification.style.background = 'rgba(239, 68, 68, 0.2)';
        notification.style.border = '1px solid rgba(239, 68, 68, 0.5)';
        notification.style.color = '#ef4444';
        notification.innerHTML = `<span style="font-size: 1.2rem;">✕</span> ${message}`;
    }
    
    container.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 5000);
}

// ============================================================================
// RESET SYSTEM
// ============================================================================

function confirmResetSystem() {
    document.getElementById('deleteMessage').innerHTML = `
        <div style="text-align: center;">
            <div style="font-size: 3rem; margin-bottom: 16px;">🔄</div>
            <div style="color: #ef4444; font-weight: 700; font-size: 1.2rem; margin-bottom: 12px;">
                RESET ENTIRE VOTING SYSTEM?
            </div>
            <div style="color: #94a3b8; font-size: 0.95rem; margin-bottom: 16px;">
                This will:
                <ul style="text-align: left; margin: 16px auto; max-width: 300px; color: #cbd5e1;">
                    <li>Reset all vote counts to 0</li>
                    <li>Clear all voting status</li>
                    <li>Allow all voters to vote again</li>
                </ul>
            </div>
            <div style="color: #ef4444; font-weight: 600; font-size: 0.9rem;">
                ⚠️ THIS ACTION CANNOT BE UNDONE! ⚠️
            </div>
        </div>
    `;
    
    const confirmBtn = document.getElementById('confirmDeleteBtn');
    confirmBtn.textContent = 'Yes, Reset System';
    confirmBtn.style.background = '#ef4444';
    confirmBtn.onclick = () => executeResetSystem();
    
    document.getElementById('deleteModal').classList.add('active');
}

async function executeResetSystem() {
    try {
        const response = await fetch('/api/admin/reset-system', {
            method: 'POST',
            credentials: 'same-origin',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        const data = await response.json();
        
        if (data.success) {
            showSuccess('✅ Voting system reset successfully! All vote counts are now 0.');
            closeDeleteModal();
            
            // Reload all data
            await loadDashboardData();
            await loadCandidates();
            await loadVoters();
            await loadResults();
            
            // Log the reset action
            logAuditEvent('RESET_SYSTEM', 'Reset all votes and voting status', sessionStorage.getItem('voterId') || 'admin');
            
            // Update recent activity
            renderRecentActivity();
        } else {
            showError(data.message || 'Failed to reset system');
        }
    } catch (error) {
        console.error('Error resetting system:', error);
        showError('Network error. Please try again.');
    }
}

// ============================================================================
// LOGOUT
// ============================================================================

async function logout() {
    try {
        logAuditEvent('LOGOUT', 'Admin logged out', sessionStorage.getItem('voterId') || 'admin');
        
        await fetch('/api/auth/logout', {
            method: 'POST',
            credentials: 'same-origin'
        });
    } catch (error) {
        console.error('Logout error:', error);
    } finally {
        sessionStorage.clear();
        window.location.href = '/';
    }
}

// ============================================================================
// CSS ANIMATIONS
// ============================================================================

const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
    
    @keyframes pulse {
        0%, 100% {
            opacity: 1;
        }
        50% {
            opacity: 0.3;
        }
    }
`;
document.head.appendChild(style);
