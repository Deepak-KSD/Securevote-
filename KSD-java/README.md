# Secure Voting System - Web Application

A modern, secure web-based voting system built with Spring Boot, H2 Database, and advanced UI design.

## 🚀 Features

### Frontend
- ✨ **Modern UI Design** - Sleek, responsive interface with gradient colors and animations
- 📱 **Mobile Responsive** - Works seamlessly on all devices
- 🎨 **Advanced CSS** - Professional styling with smooth transitions and hover effects
- 🌙 **Dark Theme** - Eye-friendly dark mode design

### Backend
- 🔒 **Secure Authentication** - SHA-256 password hashing
- 📊 **Real-time Results** - Live vote counting and statistics
- 👥 **Role-based Access** - Separate voter and admin interfaces
- 💾 **Local Database** - H2 embedded database for data persistence
- 🔐 **Vote Integrity** - One vote per voter enforcement
- 📝 **Audit Trail** - Complete voting history tracking

### Admin Features
- ➕ Add/Remove candidates
- 👥 View all registered voters
- 📊 Monitor voting statistics
- 📈 Real-time results dashboard

## 🛠️ Technologies Used

- **Backend**: Spring Boot 3.2.0, Spring Data JPA, Spring Security
- **Database**: H2 (embedded local database)
- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Template Engine**: Thymeleaf
- **Build Tool**: Maven

## 📋 Prerequisites

- Java 17 or higher
- Maven 3.6 or higher

## 🚦 Getting Started

### 1. Build the Project

```bash
mvn clean install
```

### 2. Run the Application

```bash
mvn spring-boot:run
```

Or run the JAR file:

```bash
java -jar target/secure-voting-system-1.0.0.jar
```

### 3. Access the Application

Open your browser and navigate to:
- **Application**: http://localhost:8080
- **H2 Console**: http://localhost:8080/h2-console

#### H2 Console Connection Settings:
- JDBC URL: `jdbc:h2:file:./data/votingdb`
- Username: `admin`
- Password: `admin123`

## 👤 Default Credentials

### Admin Account
- **Voter ID**: `admin`
- **Password**: `admin123`

### Sample Candidates
The system comes pre-loaded with 4 sample candidates:
1. Alice Johnson (Democratic Party)
2. Bob Smith (Republican Party)
3. Carol Davis (Independent)
4. David Wilson (Green Party)

## 📱 Application Pages

### 1. Home Page (`/`)
- Landing page with feature highlights
- Links to login and registration
- Access to public results

### 2. Registration (`/register`)
- New voter registration
- Password validation
- Unique voter ID enforcement

### 3. Login (`/login`)
- Secure authentication
- Role-based redirection
- Session management

### 4. Voting Page (`/vote`)
- View all candidates
- Cast vote with confirmation
- One-time voting enforcement
- Beautiful candidate cards with descriptions

### 5. Results Page (`/results`)
- Real-time vote counts
- Percentage calculations
- Visual progress bars
- Leading candidate display

### 6. Admin Dashboard (`/admin`)
- Candidate management (add/delete)
- Voter list with status
- Comprehensive statistics
- Multi-tab interface

## 🔐 Security Features

1. **Password Hashing**: SHA-256 encryption for all passwords
2. **Session Management**: Secure HTTP sessions
3. **CSRF Protection**: (Can be enabled in production)
4. **Role-based Access Control**: Admin vs Voter permissions
5. **Vote Integrity**: Database constraints prevent duplicate voting

## 📂 Project Structure

```
KSD-java/
├── src/
│   ├── main/
│   │   ├── java/com/voting/
│   │   │   ├── VotingSystemApplication.java
│   │   │   ├── config/
│   │   │   │   ├── SecurityConfig.java
│   │   │   │   └── DataInitializer.java
│   │   │   ├── controller/
│   │   │   │   ├── WebController.java
│   │   │   │   ├── AuthController.java
│   │   │   │   ├── VotingController.java
│   │   │   │   └── AdminController.java
│   │   │   ├── entity/
│   │   │   │   ├── Voter.java
│   │   │   │   ├── Candidate.java
│   │   │   │   └── Vote.java
│   │   │   ├── repository/
│   │   │   │   ├── VoterRepository.java
│   │   │   │   ├── CandidateRepository.java
│   │   │   │   └── VoteRepository.java
│   │   │   ├── service/
│   │   │   │   ├── VoterService.java
│   │   │   │   ├── CandidateService.java
│   │   │   │   └── VotingService.java
│   │   │   └── dto/
│   │   │       ├── LoginRequest.java
│   │   │       ├── RegisterRequest.java
│   │   │       ├── VoteRequest.java
│   │   │       └── CandidateRequest.java
│   │   └── resources/
│   │       ├── application.properties
│   │       ├── static/
│   │       │   ├── css/
│   │       │   │   └── style.css
│   │       │   └── js/
│   │       │       ├── app.js
│   │       │       ├── auth.js
│   │       │       ├── vote.js
│   │       │       ├── results.js
│   │       │       └── admin.js
│   │       └── templates/
│   │           ├── index.html
│   │           ├── login.html
│   │           ├── register.html
│   │           ├── vote.html
│   │           ├── results.html
│   │           └── admin.html
├── data/
│   └── votingdb.mv.db (created automatically)
└── pom.xml
```

## 🎯 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new voter
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/session` - Check session

### Voting
- `GET /api/voting/candidates` - Get all candidates
- `POST /api/voting/cast` - Cast a vote
- `GET /api/voting/results` - Get election results

### Admin (Protected)
- `GET /api/admin/voters` - Get all voters
- `POST /api/admin/candidates` - Add candidate
- `DELETE /api/admin/candidates/{id}` - Delete candidate

## 🎨 Design Features

### Color Scheme
- Primary: Indigo Blue (#6366f1)
- Secondary: Purple (#8b5cf6)
- Success: Green (#10b981)
- Danger: Red (#ef4444)
- Dark Background: Navy (#0f172a)

### UI Components
- Gradient buttons with hover effects
- Animated cards and transitions
- Progress bars with smooth animations
- Modal confirmations
- Responsive grid layouts
- Custom scrollbars
- Shadow effects and depth

## 🔧 Configuration

### Database Configuration
Edit `application.properties`:
```properties
spring.datasource.url=jdbc:h2:file:./data/votingdb
spring.datasource.username=admin
spring.datasource.password=admin123
```

### Server Port
Change the port in `application.properties`:
```properties
server.port=8080
```

## 📊 Database Schema

### Voters Table
- id (Primary Key)
- voter_id (Unique)
- hashed_password
- has_voted
- role
- registered_at
- voted_at

### Candidates Table
- id (Primary Key)
- name
- party
- description
- image_url
- vote_count

### Votes Table
- id (Primary Key)
- voter_id
- candidate_id
- voted_at

## 🚀 Production Deployment

For production deployment:

1. **Enable CSRF Protection** in SecurityConfig
2. **Use External Database** (MySQL/PostgreSQL)
3. **Set Strong Passwords** for admin account
4. **Enable HTTPS**
5. **Configure CORS** if needed
6. **Set up Logging**
7. **Add Rate Limiting**

## 📝 Usage Flow

1. **Register** as a new voter or login as admin
2. **Login** with your credentials
3. **Vote** - Select a candidate and confirm
4. **View Results** - Check real-time election results
5. **Admin** - Manage candidates and monitor voting

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Change port in application.properties or kill the process
netstat -ano | findstr :8080
taskkill /PID <PID> /F
```

### Database Lock Issues
```bash
# Delete the database files and restart
rm -rf data/votingdb*
```

### Build Errors
```bash
# Clean and rebuild
mvn clean install -U
```

## 📄 License

This project is created for educational purposes.

## 👨‍💻 Author

Created with ❤️ for secure and transparent voting

## 🎉 Enjoy Voting!

Your vote matters! 🗳️
