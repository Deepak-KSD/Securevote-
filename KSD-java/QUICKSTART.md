# 🚀 Quick Start Guide - Secure Voting System

## What You Have Now

A **complete full-stack web application** with:

✅ **Modern Frontend**
- Beautiful dark-themed UI with gradients
- Responsive design for all devices
- Smooth animations and transitions
- Interactive voting interface
- Real-time results dashboard
- Admin panel with tabs

✅ **Powerful Backend**
- Spring Boot REST API
- Secure authentication (SHA-256)
- H2 local database
- Role-based access control
- Vote integrity enforcement

## 🎯 How to Run

### Option 1: Using Maven (Recommended)

```powershell
cd "c:\Users\deepa\OneDrive\Documents\study\WEB JAVA\KSD-java"
mvn spring-boot:run
```

### Option 2: Build JAR First

```powershell
cd "c:\Users\deepa\OneDrive\Documents\study\WEB JAVA\KSD-java"
mvn clean package
java -jar target/secure-voting-system-1.0.0.jar
```

## 🌐 Access the Application

Once running, open your browser:

- **Home Page**: http://localhost:8080
- **Login**: http://localhost:8080/login
- **Register**: http://localhost:8080/register
- **Database Console**: http://localhost:8080/h2-console

## 👤 Login Credentials

### Admin
- **ID**: `admin`
- **Password**: `admin123`

### Create Your Own Voter Account
- Go to http://localhost:8080/register
- Use any email as Voter ID
- Create a password

## 📱 Pages Available

### 1. **Home** (`/`)
   - Modern landing page
   - Feature showcase
   - CTA buttons

### 2. **Login** (`/login`)
   - Secure authentication
   - Beautiful form design

### 3. **Register** (`/register`)
   - New voter registration
   - Password validation

### 4. **Vote** (`/vote`)
   - View all candidates
   - Cast your vote
   - Confirmation modal

### 5. **Results** (`/results`)
   - Live vote counts
   - Progress bars
   - Statistics cards

### 6. **Admin Dashboard** (`/admin`)
   - Manage candidates
   - View voters
   - Monitor results

## 🎨 UI Features

- **Dark Theme** with navy blue background
- **Gradient Buttons** (Indigo to Purple)
- **Card Animations** on hover
- **Progress Bars** for results
- **Modal Confirmations**
- **Responsive Grid Layouts**
- **Icon Integration**
- **Smooth Transitions**

## 📂 What Was Created

### Backend Files
```
src/main/java/com/voting/
├── VotingSystemApplication.java (Main app)
├── config/
│   ├── SecurityConfig.java
│   └── DataInitializer.java
├── controller/
│   ├── WebController.java (Page routes)
│   ├── AuthController.java (Login/Register API)
│   ├── VotingController.java (Voting API)
│   └── AdminController.java (Admin API)
├── entity/
│   ├── Voter.java
│   ├── Candidate.java
│   └── Vote.java
├── repository/
│   ├── VoterRepository.java
│   ├── CandidateRepository.java
│   └── VoteRepository.java
├── service/
│   ├── VoterService.java
│   ├── CandidateService.java
│   └── VotingService.java
└── dto/
    ├── LoginRequest.java
    ├── RegisterRequest.java
    ├── VoteRequest.java
    └── CandidateRequest.java
```

### Frontend Files
```
src/main/resources/
├── templates/
│   ├── index.html (Home page)
│   ├── login.html (Login page)
│   ├── register.html (Registration)
│   ├── vote.html (Voting interface)
│   ├── results.html (Results page)
│   └── admin.html (Admin dashboard)
├── static/
│   ├── css/
│   │   └── style.css (Modern styling - 700+ lines!)
│   └── js/
│       ├── app.js (Common utilities)
│       ├── auth.js (Login/Register logic)
│       ├── vote.js (Voting logic)
│       ├── results.js (Results display)
│       └── admin.js (Admin functions)
└── application.properties (Configuration)
```

## 🔥 Key Features

### Security
- SHA-256 password encryption
- Session management
- Role-based access (Admin/Voter)
- One vote per voter enforcement

### Database
- H2 embedded database
- Automatic schema creation
- Data persistence
- Sample data pre-loaded

### User Experience
- Intuitive navigation
- Real-time feedback
- Loading animations
- Error handling
- Success messages
- Confirmation dialogs

## 🎮 Test the Application

1. **Register a new voter**
   - Go to `/register`
   - Create account with email and password

2. **Login as voter**
   - Go to `/login`
   - Enter your credentials
   - You'll be redirected to voting page

3. **Cast a vote**
   - See all candidates
   - Click on one to vote
   - Confirm your choice

4. **View results**
   - Go to `/results`
   - See live vote counts
   - Check progress bars

5. **Login as admin**
   - ID: `admin`, Password: `admin123`
   - Add/remove candidates
   - View all voters
   - Monitor statistics

## 🛠️ Troubleshooting

### If Maven is not installed:
1. Download from https://maven.apache.org/download.cgi
2. Extract and add to PATH
3. Or use your IDE (Eclipse/IntelliJ) to run

### If port 8080 is busy:
Edit `application.properties`:
```properties
server.port=8081
```

### To reset database:
Delete the `data` folder and restart

## 💡 Customization

### Change Colors
Edit `src/main/resources/static/css/style.css`:
```css
:root {
    --primary-color: #6366f1; /* Change this */
    --secondary-color: #8b5cf6; /* And this */
}
```

### Add More Candidates
Login as admin and use the "Add Candidate" form

### Modify Features
All backend logic is in `service/` folder
All frontend logic is in `static/js/` folder

## 📞 Support

Check `README.md` for detailed documentation!

---

**Your complete voting system is ready! 🎉**

Run it now and see the beautiful interface! 🚀
