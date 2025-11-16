# System Architecture - Progressive Student Dashboard

## 📐 Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                        CLIENT BROWSER                                │
│                     (http://localhost)                               │
└────────────────────────────┬────────────────────────────────────────┘
                             │
                             │ HTTP/HTTPS
                             ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    FRONTEND (React + Vite)                           │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │  Components                                                   │  │
│  │  ├── Login/Register (MUI Forms)                             │  │
│  │  ├── StudentDashboard (Recharts)                            │  │
│  │  ├── MentorDashboard (Tables + Charts)                      │  │
│  │  └── Navbar, ProtectedRoute                                 │  │
│  └──────────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │  Context & State                                             │  │
│  │  └── AuthContext (JWT, User State)                          │  │
│  └──────────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │  API Client (Axios)                                          │  │
│  │  └── api.js (Interceptors, Error Handling)                  │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                      │
│  Port: 80 (Nginx)                                                   │
└────────────────────────────┬────────────────────────────────────────┘
                             │
                             │ REST API (JSON)
                             │ /api/*
                             ▼
┌─────────────────────────────────────────────────────────────────────┐
│                   BACKEND (Node.js + Express)                        │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │  Routes Layer                                                 │  │
│  │  ├── /api/auth         → authRoutes                          │  │
│  │  ├── /api/dashboard    → dashboardRoutes                     │  │
│  │  ├── /api/courses      → courseRoutes                        │  │
│  │  └── /api/activity     → activityRoutes                      │  │
│  └──────────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │  Middleware Layer                                             │  │
│  │  ├── authenticate()    → JWT Verification                    │  │
│  │  ├── authorize()       → Role-based Access                   │  │
│  │  ├── validate()        → Input Validation                    │  │
│  │  └── errorHandler()    → Global Error Handling               │  │
│  └──────────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │  Controllers Layer                                            │  │
│  │  ├── authController                                           │  │
│  │  │   ├── register()      → Hash password, create user        │  │
│  │  │   ├── login()         → Verify credentials, issue JWT     │  │
│  │  │   └── getCurrentUser()→ Return user profile               │  │
│  │  ├── dashboardController                                      │  │
│  │  │   ├── getStudentDashboard() → Aggregates + Analytics      │  │
│  │  │   ├── getMentorDashboard()  → Class metrics               │  │
│  │  │   └── getStudentTimeline()  → Individual timeline         │  │
│  │  ├── courseController                                         │  │
│  │  │   ├── getAllCourses()                                      │  │
│  │  │   ├── getCourseById()                                      │  │
│  │  │   └── createCourse()                                       │  │
│  │  └── activityController                                       │  │
│  │      ├── recordActivity()     → Save events                   │  │
│  │      ├── getActivityHistory() → Query events                  │  │
│  │      └── exportActivityData() → CSV generation               │  │
│  └──────────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │  Models Layer (Mongoose)                                      │  │
│  │  ├── User            → Schema, password hashing              │  │
│  │  ├── Course          → Schema, virtuals                       │  │
│  │  ├── Lesson          → Schema, indexing                       │  │
│  │  └── ActivityEvent   → Schema, aggregation pipelines         │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                      │
│  Port: 5000 (Express Server)                                        │
└────────────────────────────┬────────────────────────────────────────┘
                             │
                             │ MongoDB Protocol
                             │ mongoose.connect()
                             ▼
┌─────────────────────────────────────────────────────────────────────┐
│                   DATABASE (MongoDB 7.0)                             │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │  Collections                                                  │  │
│  │  ├── users                                                    │  │
│  │  │   └── { _id, name, email, password, role, createdAt }    │  │
│  │  ├── courses                                                  │  │
│  │  │   └── { _id, title, description, difficulty, topics }     │  │
│  │  ├── lessons                                                  │  │
│  │  │   └── { _id, course, title, durationEstimate, order }     │  │
│  │  └── activityevents                                           │  │
│  │      └── { _id, user, lesson, eventType, timestamp, score }  │  │
│  └──────────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │  Indexes                                                      │  │
│  │  ├── users: email (unique)                                    │  │
│  │  ├── lessons: { course, order } (compound, unique)           │  │
│  │  └── activityevents: { user, timestamp }, { user, lesson }   │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                      │
│  Port: 27017                                                        │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Data Flow Diagrams

### 1. User Registration Flow

```
User Browser
     │
     │ POST /api/auth/register
     │ { name, email, password, role }
     ▼
authRoutes
     │
     │ validate input
     ▼
authController.register()
     │
     │ 1. Check if email exists
     │ 2. Hash password (bcrypt)
     │ 3. Create user document
     │ 4. Generate JWT token
     │ 5. Update lastLogin
     ▼
MongoDB (users collection)
     │
     │ Return user + token
     ▼
Frontend (save to localStorage)
     │
     │ Redirect to /dashboard
     ▼
Dashboard Page
```

---

### 2. Dashboard Loading Flow (Student)

```
StudentDashboard Component
     │
     │ useEffect() → loadDashboard()
     │ GET /api/dashboard
     │ Authorization: Bearer <token>
     ▼
authenticate middleware
     │
     │ 1. Verify JWT token
     │ 2. Extract userId
     │ 3. Attach user to req.user
     ▼
dashboardController.getStudentDashboard()
     │
     ├─→ Find all courses
     │
     ├─→ Find all user's activity events
     │   │
     │   └─→ Populate lesson & course data
     │
     ├─→ Calculate summary metrics
     │   │
     │   ├─→ Total completed lessons (unique)
     │   ├─→ Total study time (sum sessionSeconds)
     │   └─→ Average progress (%)
     │
     ├─→ Calculate per-course progress
     │   │
     │   ├─→ Count lessons per course
     │   ├─→ Count completed per course
     │   └─→ Calculate percentComplete
     │
     ├─→ Generate time-series (30 days)
     │   │
     │   └─→ MongoDB aggregation pipeline
     │       │
     │       ├─→ $match: timestamp >= 30 days ago
     │       ├─→ $group: by date
     │       └─→ $sort: by date ASC
     │
     ├─→ Get recent activity (last 10)
     │
     └─→ Generate recommendations
         │
         ├─→ Check for low progress courses
         ├─→ Check for inactivity
         ├─→ Suggest new courses
         └─→ Celebrate achievements
     ▼
Return JSON response
     │
     │ {
     │   summary: {...},
     │   courseProgress: [...],
     │   timeSeriesData: [...],
     │   recentActivity: [...],
     │   recommendations: [...]
     │ }
     ▼
Frontend State Update
     │
     ├─→ Render summary cards
     ├─→ Render LineChart (Recharts)
     ├─→ Render PieChart (Recharts)
     ├─→ Render progress bars
     └─→ Render activity list
```

---

### 3. Activity Recording Flow

```
User clicks "Complete Lesson"
     │
     │ POST /api/activity
     │ {
     │   lessonId: "...",
     │   eventType: "lesson_completed",
     │   sessionSeconds: 1800,
     │   score: 85
     │ }
     ▼
authenticate middleware
     │
     │ Verify JWT, attach user
     ▼
recordActivityValidation
     │
     │ 1. Validate lessonId (isMongoId)
     │ 2. Validate eventType (enum)
     │ 3. Validate sessionSeconds (>= 0)
     │ 4. Validate score (0-100)
     ▼
activityController.recordActivity()
     │
     │ 1. Verify lesson exists
     │ 2. Create ActivityEvent
     │    {
     │      user: req.user._id,
     │      lesson: lessonId,
     │      eventType: "lesson_completed",
     │      sessionSeconds: 1800,
     │      score: 85,
     │      timestamp: new Date()
     │    }
     │ 3. Populate lesson & course
     ▼
MongoDB (activityevents collection)
     │
     │ Insert document
     ▼
Return success response
     │
     │ {
     │   success: true,
     │   data: {
     │     activity: {
     │       id: "...",
     │       eventType: "lesson_completed",
     │       lessonTitle: "...",
     │       courseTitle: "...",
     │       timestamp: "..."
     │     }
     │   }
     │ }
     ▼
Frontend
     │
     │ Show success notification
     │ Refresh dashboard data
     │ Update progress bars
     └─→ Re-render charts
```

---

### 4. Mentor Dashboard Flow

```
MentorDashboard Component
     │
     │ GET /api/dashboard/mentor
     │ Authorization: Bearer <mentor_token>
     ▼
authenticate + authorize('mentor')
     │
     │ Verify token & check role === 'mentor'
     ▼
dashboardController.getMentorDashboard()
     │
     ├─→ Find all students
     │   │
     │   └─→ User.find({ role: 'student' })
     │
     ├─→ For each student:
     │   │
     │   ├─→ Count completed lessons
     │   ├─→ Sum study time
     │   ├─→ Get last activity timestamp
     │   └─→ Determine isActive (< 7 days ago)
     │
     ├─→ Calculate class metrics
     │   │
     │   ├─→ Total students
     │   ├─→ Active students count
     │   ├─→ Average completed lessons
     │   └─→ Average study time
     │
     └─→ Get progress distribution
         │
         └─→ MongoDB aggregation
             │
             ├─→ $match: eventType = 'lesson_completed'
             ├─→ $lookup: join lessons
             ├─→ $group: by course
             └─→ $project: courseTitle, completions
     ▼
Return JSON response
     │
     │ {
     │   classMetrics: {...},
     │   studentRoster: [...],
     │   progressDistribution: [...]
     │ }
     ▼
Frontend
     │
     ├─→ Render class metric cards
     ├─→ Render PieChart (Active/Inactive)
     └─→ Render student roster table
         │
         │ On row click:
         │
         └─→ GET /api/dashboard/mentor/student/:id
             │
             └─→ Show timeline dialog
```

---

## 🧩 Component Hierarchy

### Frontend Component Tree

```
App.jsx (ThemeProvider, AuthProvider, Router)
  │
  ├── Login.jsx
  │     └── StyledTextField, StyledButton
  │
  ├── Register.jsx
  │     └── StyledTextField, StyledButton
  │
  ├── ProtectedRoute (HOC)
  │     │
  │     └── StudentDashboard.jsx
  │           │
  │           ├── Navbar.jsx
  │           ├── Summary Cards (Grid)
  │           ├── LineChart (Recharts)
  │           ├── PieChart (Recharts)
  │           ├── Course Progress Bars
  │           ├── Recommendations (Alerts)
  │           └── Recent Activity (List)
  │
  └── ProtectedRoute (HOC)
        │
        └── MentorDashboard.jsx
              │
              ├── Navbar.jsx
              ├── Class Metric Cards (Grid)
              ├── PieChart (Recharts)
              ├── Student Roster (Table)
              └── Timeline Dialog
                    └── Student Activity List
```

---

## 🔐 Security Architecture

### Authentication Flow

```
1. User Registration
   ├── Password → bcrypt.hash(password, 10 rounds)
   └── Store hashed password in DB

2. User Login
   ├── Verify email exists
   ├── bcrypt.compare(inputPassword, hashedPassword)
   └── If valid → Generate JWT token
       │
       └── jwt.sign({ userId }, SECRET, { expiresIn: '7d' })

3. Protected Requests
   ├── Extract token from Authorization header
   ├── jwt.verify(token, SECRET)
   ├── Find user by decoded.userId
   └── Attach user to req.user

4. Role-Based Access
   ├── Check req.user.role
   └── Allow/Deny based on required role
```

### Security Features

✅ **Password Hashing** - bcrypt with salt rounds  
✅ **JWT Tokens** - Stateless authentication  
✅ **Input Validation** - express-validator  
✅ **Role-Based Access** - Middleware checks  
✅ **Error Sanitization** - No stack traces in production  
✅ **CORS** - Controlled origins  
✅ **MongoDB Injection Prevention** - Mongoose escaping  

---

## 📊 Database Schema Relationships

```
┌──────────────┐
│    Users     │
│ (students &  │
│   mentors)   │
└──────┬───────┘
       │
       │ 1:N (one user has many activities)
       │
       ▼
┌──────────────────┐
│ ActivityEvents   │◄───────┐
│                  │        │
│ - user           │        │ N:1 (many events for one lesson)
│ - lesson         │        │
│ - eventType      │        │
│ - timestamp      │        │
│ - score          │        │
└──────────────────┘        │
                            │
                            │
                     ┌──────┴───────┐
                     │   Lessons    │
                     │              │◄──────┐
                     │ - course     │       │
                     │ - title      │       │ N:1 (many lessons per course)
                     │ - order      │       │
                     └──────────────┘       │
                                            │
                                            │
                                     ┌──────┴───────┐
                                     │   Courses    │
                                     │              │
                                     │ - title      │
                                     │ - difficulty │
                                     │ - topics     │
                                     └──────────────┘

Relationships:
• One User → Many ActivityEvents
• One Lesson → Many ActivityEvents
• One Course → Many Lessons
• ActivityEvent references both User AND Lesson
```

---

## 🐳 Docker Architecture

```
Docker Host (Windows)
  │
  ├── Network: psd-network (bridge)
  │     │
  │     ├── Container: psd-frontend (React + Nginx)
  │     │   │
  │     │   ├── Image: node:18-alpine → nginx:alpine
  │     │   ├── Build: Multi-stage (build + serve)
  │     │   ├── Port: 80:80
  │     │   └── Proxy: /api → backend:5000
  │     │
  │     ├── Container: psd-backend (Node.js + Express)
  │     │   │
  │     │   ├── Image: node:18-alpine
  │     │   ├── Port: 5000:5000
  │     │   ├── Env: MONGO_URI, JWT_SECRET
  │     │   └── Depends on: mongodb (healthcheck)
  │     │
  │     └── Container: psd-mongodb (MongoDB 7.0)
  │           │
  │           ├── Image: mongo:7.0
  │           ├── Port: 27017:27017
  │           ├── Volume: mongodb_data:/data/db
  │           └── Healthcheck: mongosh ping
  │
  └── Volumes
        └── mongodb_data (persistent storage)
```

---

## 🚀 Deployment Architecture (Production)

```
Internet (HTTPS)
     │
     ▼
Load Balancer (Nginx/Cloudflare)
     │
     ├─→ Frontend (Static CDN)
     │     │
     │     └─→ S3 / Netlify / Vercel
     │
     └─→ Backend (API Server)
           │
           ├─→ Node.js Cluster (PM2)
           │   ├── Instance 1
           │   ├── Instance 2
           │   └── Instance 3
           │
           └─→ MongoDB Atlas
                 │
                 ├── Primary Node
                 ├── Secondary Node
                 └── Arbiter Node
```

**Production Checklist:**
- [ ] Environment variables in secrets manager
- [ ] HTTPS with SSL certificates
- [ ] Database backups (daily)
- [ ] Logging (Winston + CloudWatch)
- [ ] Monitoring (DataDog / New Relic)
- [ ] Rate limiting (express-rate-limit)
- [ ] CORS restricted to production domain
- [ ] Helmet.js for security headers

---

This architecture ensures:
✅ **Scalability** - Horizontal scaling with containers  
✅ **Maintainability** - Clear separation of concerns  
✅ **Security** - Multiple layers of protection  
✅ **Performance** - Optimized queries and caching  
✅ **Reliability** - Health checks and error handling  
