// Vote Verification Page

document.addEventListener('DOMContentLoaded', () => {
    setupVerificationForm();
    setupCodeFormatting();
});

function setupVerificationForm() {
    const form = document.getElementById('verificationForm');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        await verifyVote();
    });
}

function setupCodeFormatting() {
    const codeInput = document.getElementById('verificationCode');
    
    // Auto-format code with dashes
    codeInput.addEventListener('input', (e) => {
        let value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
        
        // Format as XXXX-XXXX-XXXX-XXXX
        if (value.length > 0) {
            value = value.match(/.{1,4}/g).join('-');
        }
        
        e.target.value = value;
    });
    
    // Prevent invalid characters
    codeInput.addEventListener('keypress', (e) => {
        const char = String.fromCharCode(e.which);
        if (!/[A-Za-z0-9-]/.test(char)) {
            e.preventDefault();
        }
    });
}

async function verifyVote() {
    const codeInput = document.getElementById('verificationCode');
    const code = codeInput.value.trim();
    const resultDiv = document.getElementById('verificationResult');
    
    // Clear previous results
    resultDiv.style.display = 'none';
    resultDiv.innerHTML = '';
    
    // Validate format
    if (!code || code.length !== 19) {
        showError('Please enter a valid 16-character verification code');
        return;
    }
    
    // Disable form during verification
    const submitBtn = document.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Verifying...';
    
    try {
        const response = await fetch('/api/voting/verify', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                verificationCode: code
            })
        });
        
        const result = await response.json();
        
        if (result.verified) {
            showSuccess(result);
        } else {
            showError(result.message || 'Verification code not found');
        }
    } catch (error) {
        showError('Network error. Please try again.');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Verify My Vote';
    }
}

function showSuccess(result) {
    const resultDiv = document.getElementById('verificationResult');
    
    resultDiv.innerHTML = `
        <div class="verification-success">
            <div class="success-icon">✓</div>
            <h2>Vote Verified Successfully!</h2>
            <p>Your vote has been confirmed in the system.</p>
            
            <div class="verification-details">
                <h3>Verification Details</h3>
                <div class="detail-row">
                    <span class="detail-label">Status:</span>
                    <span class="detail-value verified">✓ Recorded and Counted</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Timestamp:</span>
                    <span class="detail-value">${formatTimestamp(result.timestamp)}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Receipt Hash:</span>
                    <span class="detail-value hash-value">${result.receiptHash}</span>
                </div>
            </div>
            
            <div class="verification-guarantee">
                <svg width="20" height="20" viewBox="0 0 16 16" fill="currentColor">
                    <path d="M8 1a2 2 0 0 1 2 2v4H6V3a2 2 0 0 1 2-2zm3 6V3a3 3 0 0 0-6 0v4a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"/>
                </svg>
                <p><strong>Your privacy remains protected.</strong> This verification only confirms your vote was counted - it does not reveal how you voted.</p>
            </div>
            
            <div class="verification-actions">
                <a href="/results" class="btn btn-primary">View Election Results</a>
                <button onclick="resetForm()" class="btn btn-secondary">Verify Another Code</button>
            </div>
        </div>
    `;
    
    resultDiv.style.display = 'block';
    resultDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function showError(message) {
    const resultDiv = document.getElementById('verificationResult');
    
    resultDiv.innerHTML = `
        <div class="verification-error">
            <div class="error-icon">✕</div>
            <h2>Verification Failed</h2>
            <p>${message}</p>
            
            <div class="error-help">
                <h4>Common Issues:</h4>
                <ul>
                    <li>Double-check your verification code for typos</li>
                    <li>Ensure you're using the correct code format (XXXX-XXXX-XXXX-XXXX)</li>
                    <li>Note: Letters O, I and numbers 0, 1 are not used in codes</li>
                    <li>If you lost your code, your vote is still counted - verification is optional</li>
                </ul>
            </div>
            
            <div class="verification-actions">
                <button onclick="resetForm()" class="btn btn-primary">Try Again</button>
                <a href="/results" class="btn btn-secondary">View Results</a>
            </div>
        </div>
    `;
    
    resultDiv.style.display = 'block';
    resultDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function resetForm() {
    document.getElementById('verificationForm').reset();
    document.getElementById('verificationResult').style.display = 'none';
    document.getElementById('verificationCode').focus();
}

function formatTimestamp(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        timeZoneName: 'short'
    });
}
