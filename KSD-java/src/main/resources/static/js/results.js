// Results Page JavaScript

document.addEventListener('DOMContentLoaded', async () => {
    await loadResults();
    
    // Refresh button
    document.getElementById('refreshBtn').addEventListener('click', loadResults);
});

// Load results
async function loadResults() {
    try {
        const response = await fetch('/api/voting/results');
        const data = await response.json();
        
        displayResults(data);
    } catch (error) {
        console.error('Failed to load results:', error);
    }
}

// Display results
function displayResults(data) {
    const { candidates, totalVotes } = data;
    
    // Update statistics
    document.getElementById('totalVotes').textContent = totalVotes;
    document.getElementById('totalCandidates').textContent = candidates.length;
    
    // Find leading candidate
    let maxVotes = 0;
    let leadingCandidate = '-';
    candidates.forEach(c => {
        if (c.voteCount > maxVotes) {
            maxVotes = c.voteCount;
            leadingCandidate = c.name;
        }
    });
    document.getElementById('leadingCandidate').textContent = leadingCandidate;
    
    // Sort candidates by votes
    candidates.sort((a, b) => b.voteCount - a.voteCount);
    
    // Display results
    const container = document.getElementById('resultsContainer');
    container.innerHTML = '';
    
    candidates.forEach((candidate, index) => {
        const percentage = totalVotes > 0 ? ((candidate.voteCount / totalVotes) * 100).toFixed(1) : 0;
        const card = createResultCard(candidate, percentage, index + 1);
        container.appendChild(card);
    });
}

// Create result card
function createResultCard(candidate, percentage, rank) {
    const card = document.createElement('div');
    card.className = 'result-card';
    card.style.animation = `fadeInUp 0.5s ease ${rank * 0.1}s both`;
    
    const initials = candidate.name.split(' ').map(n => n[0]).join('');
    
    card.innerHTML = `
        <div class="result-avatar">${initials}</div>
        <div class="result-info">
            <div class="result-name">${candidate.name}</div>
            <div class="result-party">${candidate.party}</div>
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${percentage}%"></div>
            </div>
        </div>
        <div class="result-stats">
            <div class="result-votes">${candidate.voteCount}</div>
            <div class="result-percentage">${percentage}%</div>
        </div>
    `;
    
    return card;
}
