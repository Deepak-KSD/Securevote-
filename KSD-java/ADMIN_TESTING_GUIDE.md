# Admin Panel Testing Guide

## Application is now running on: http://localhost:8080

## Testing Steps:

### 1. Open Browser Developer Console
- Open your browser (Chrome, Firefox, or Edge)
- Press **F12** to open Developer Tools
- Click on the **Console** tab

### 2. Login as Admin
- Navigate to: http://localhost:8080/login
- Enter credentials:
  - **Voter ID**: `admin`
  - **Password**: `admin123`
- Click Login

### 3. Access Admin Panel
- After login, you should be redirected to the voting page
- Look for **"Admin Panel"** button in the top-right corner
- Click it to access: http://localhost:8080/admin

### 4. Check Console for Debug Messages
Watch for these messages in the browser console:
```
Admin panel initializing...
Auth data received: {authenticated: true, role: 'ADMIN', voterId: 'admin'}
Admin authenticated, loading panel...
Loading candidates...
Candidates response status: 200
Loaded candidates: [count]
Candidates loaded successfully
Loading voters...
Voters response status: 200
Loaded voters: [count]
Voters loaded successfully
Loading results...
Results response status: 200
Results data: {...}
Results loaded successfully
Admin panel loaded successfully!
```

### 5. Test Admin Features

#### A. View Candidates Tab
- Should see list of existing candidates
- If no candidates, should show "No candidates available yet"
- Check for any error messages

#### B. Add New Candidate
- Click on **Candidates** tab
- Fill in the form:
  - **Name**: Minimum 3 characters (e.g., "John Smith")
  - **Party**: Minimum 2 characters (e.g., "Independent")
  - **Description**: Minimum 10 characters (e.g., "Experienced leader focused on education")
- Click **Add Candidate**
- Should see success message
- New candidate should appear in the list

#### C. View Voters Tab
- Click on **Voters** tab
- Should see list of registered voters
- Each voter shows:
  - Voter ID
  - Role (ADMIN/USER)
  - Registration date
  - Voted status (badge)
  - Delete button (except for admin user)

#### D. Add New Voter
- Fill in the form:
  - **Voter ID**: Minimum 3 characters (e.g., "voter123")
  - **Password**: Minimum 6 characters (e.g., "password123")
- Click **Register Voter**
- Should see success message
- New voter should appear in the list

#### E. View Results Tab
- Click on **Results** tab
- Should see voting results with:
  - Candidate names
  - Vote counts
  - Progress bars
  - Percentages

#### F. Delete Operations
- Try deleting a candidate (if any exist)
- Try deleting a voter (if any exist, except admin)
- Should see confirmation and list should update

### 6. Common Issues and Solutions

#### Issue: Admin panel redirects to login
**Solution**: 
- Make sure you logged in with admin credentials (admin/admin123)
- Check console for authentication errors
- Try clearing browser cache and cookies

#### Issue: Data not loading
**Solution**:
- Check console for error messages
- Look for HTTP status codes (should be 200)
- Verify server is running on port 8080

#### Issue: Forms not submitting
**Solution**:
- Check validation messages
- Ensure all fields meet minimum requirements
- Check console for JavaScript errors

#### Issue: "Error loading [candidates/voters/results]"
**Solution**:
- Check console for specific error message
- Verify API endpoint is responding
- Check server logs for Java exceptions

### 7. Report Issues
If the admin panel is still not working, please provide:
1. **Console output** from browser (copy all messages)
2. **Specific error messages** you see
3. **Which feature** is not working (login, loading data, adding items, deleting items)
4. **Screenshots** if possible

---

## Quick Test Commands

Test if APIs are responding (run in browser console):

```javascript
// Test session check
fetch('/api/auth/session').then(r => r.json()).then(console.log);

// Test candidates API
fetch('/api/admin/candidates').then(r => r.json()).then(console.log);

// Test voters API
fetch('/api/admin/voters').then(r => r.json()).then(console.log);

// Test results API
fetch('/api/voting/results').then(r => r.json()).then(console.log);
```

These commands will help identify if the issue is on the server side or client side.
