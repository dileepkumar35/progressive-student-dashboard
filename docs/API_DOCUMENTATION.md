# API Documentation - Progressive Student Dashboard

## Base URL
```
http://localhost:5000/api
```

## Authentication
All authenticated endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

---

## 1. Authentication Endpoints

### 1.1 Register User
Creates a new user account.

**Endpoint:** `POST /auth/register`

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "student"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "student",
      "createdAt": "2024-01-15T10:30:00.000Z"
    }
  }
}
```

**Validation Errors (400):**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "email": "This email is already registered",
    "password": "Password must be at least 6 characters long"
  }
}
```

---

### 1.2 Login
Authenticates a user and returns a JWT token.

**Endpoint:** `POST /auth/login`

**Request Body:**
```json
{
  "email": "student1@example.com",
  "password": "password123"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "name": "John Student",
      "email": "student1@example.com",
      "role": "student",
      "lastLogin": "2024-01-15T10:30:00.000Z",
      "createdAt": "2024-01-10T08:00:00.000Z"
    }
  }
}
```

---

### 1.3 Get Current User
Retrieves the current authenticated user's profile.

**Endpoint:** `GET /auth/me`

**Headers:** `Authorization: Bearer <token>`

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "name": "John Student",
      "email": "student1@example.com",
      "role": "student",
      "lastLogin": "2024-01-15T10:30:00.000Z",
      "createdAt": "2024-01-10T08:00:00.000Z"
    }
  }
}
```

---

## 2. Dashboard Endpoints

### 2.1 Get Student Dashboard
Returns comprehensive dashboard data for a student.

**Endpoint:** `GET /dashboard`

**Role Required:** `student`

**Headers:** `Authorization: Bearer <token>`

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "summary": {
      "totalCourses": 4,
      "completedLessons": 12,
      "totalStudyTime": 450,
      "averageProgress": 65
    },
    "courseProgress": [
      {
        "courseId": "507f1f77bcf86cd799439011",
        "courseTitle": "Introduction to Web Development",
        "totalLessons": 4,
        "completedLessons": 3,
        "percentComplete": 75,
        "timeSpent": 180
      }
    ],
    "timeSeriesData": [
      {
        "date": "2024-01-10",
        "studyTime": 60,
        "completedLessons": 2
      }
    ],
    "recentActivity": [
      {
        "eventType": "lesson_completed",
        "lessonTitle": "HTML Basics",
        "courseTitle": "Introduction to Web Development",
        "timestamp": "2024-01-15T10:30:00.000Z",
        "sessionSeconds": 2700,
        "score": 85
      }
    ],
    "recommendations": [
      {
        "type": "improve",
        "priority": "high",
        "message": "Consider reviewing Advanced React - current progress is 45%",
        "courseId": "507f1f77bcf86cd799439012"
      }
    ]
  }
}
```

---

### 2.2 Get Mentor Dashboard
Returns class-wide metrics for mentors.

**Endpoint:** `GET /dashboard/mentor`

**Role Required:** `mentor`

**Headers:** `Authorization: Bearer <token>`

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "classMetrics": {
      "totalStudents": 4,
      "activeStudents": 3,
      "inactiveStudents": 1,
      "avgCompletedLessons": 10,
      "avgStudyTime": 380,
      "totalCourses": 4
    },
    "studentRoster": [
      {
        "studentId": "507f1f77bcf86cd799439011",
        "studentName": "John Student",
        "studentEmail": "student1@example.com",
        "completedLessons": 12,
        "totalStudyTime": 450,
        "lastActivity": "2024-01-15T10:30:00.000Z",
        "isActive": true
      }
    ],
    "progressDistribution": [
      {
        "courseTitle": "Introduction to Web Development",
        "completions": 15
      }
    ]
  }
}
```

---

### 2.3 Get Student Timeline
Returns activity timeline for a specific student (mentor only).

**Endpoint:** `GET /dashboard/mentor/student/:studentId`

**Role Required:** `mentor`

**Headers:** `Authorization: Bearer <token>`

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "student": {
      "id": "507f1f77bcf86cd799439011",
      "name": "John Student",
      "email": "student1@example.com"
    },
    "timeline": [
      {
        "eventType": "lesson_completed",
        "lessonTitle": "HTML Basics",
        "courseTitle": "Introduction to Web Development",
        "timestamp": "2024-01-15T10:30:00.000Z",
        "sessionSeconds": 2700,
        "score": 85
      }
    ]
  }
}
```

---

## 3. Course Endpoints

### 3.1 Get All Courses
Returns all available courses.

**Endpoint:** `GET /courses`

**Headers:** `Authorization: Bearer <token>`

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "courses": [
      {
        "_id": "507f1f77bcf86cd799439011",
        "title": "Introduction to Web Development",
        "description": "Learn HTML, CSS, and JavaScript",
        "difficulty": "beginner",
        "topics": ["HTML", "CSS", "JavaScript"],
        "estimatedDuration": 40,
        "lessonCount": 4,
        "createdAt": "2024-01-01T00:00:00.000Z"
      }
    ]
  }
}
```

---

### 3.2 Get Course by ID
Returns a single course with its lessons.

**Endpoint:** `GET /courses/:id`

**Headers:** `Authorization: Bearer <token>`

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "course": {
      "_id": "507f1f77bcf86cd799439011",
      "title": "Introduction to Web Development",
      "description": "Learn HTML, CSS, and JavaScript",
      "difficulty": "beginner",
      "topics": ["HTML", "CSS", "JavaScript"],
      "estimatedDuration": 40,
      "lessons": [
        {
          "_id": "507f1f77bcf86cd799439021",
          "title": "HTML Basics",
          "description": "Learn HTML tags",
          "durationEstimate": 45,
          "order": 1
        }
      ]
    }
  }
}
```

---

### 3.3 Create Course
Creates a new course (mentor only).

**Endpoint:** `POST /courses`

**Role Required:** `mentor`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "title": "Advanced Python",
  "description": "Master Python programming",
  "difficulty": "advanced",
  "topics": ["Python", "OOP", "Async"],
  "estimatedDuration": 60
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Course created successfully",
  "data": {
    "course": {
      "_id": "507f1f77bcf86cd799439099",
      "title": "Advanced Python",
      "description": "Master Python programming",
      "difficulty": "advanced",
      "topics": ["Python", "OOP", "Async"],
      "estimatedDuration": 60
    }
  }
}
```

---

## 4. Activity Endpoints

### 4.1 Record Activity
Records a learning activity event.

**Endpoint:** `POST /activity`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "lessonId": "507f1f77bcf86cd799439021",
  "eventType": "lesson_completed",
  "sessionSeconds": 2700,
  "score": 85
}
```

**Event Types:**
- `lesson_started` - User began a lesson
- `lesson_completed` - User finished a lesson
- `study_session` - User studied without completion

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Activity recorded successfully",
  "data": {
    "activity": {
      "id": "507f1f77bcf86cd799439031",
      "eventType": "lesson_completed",
      "lessonTitle": "HTML Basics",
      "courseTitle": "Introduction to Web Development",
      "timestamp": "2024-01-15T10:30:00.000Z",
      "sessionSeconds": 2700,
      "score": 85
    }
  }
}
```

---

### 4.2 Get Activity History
Returns user's activity history.

**Endpoint:** `GET /activity`

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `limit` (optional, default: 50) - Number of results
- `eventType` (optional) - Filter by event type

**Example:** `GET /activity?limit=20&eventType=lesson_completed`

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "activities": [
      {
        "id": "507f1f77bcf86cd799439031",
        "eventType": "lesson_completed",
        "lessonTitle": "HTML Basics",
        "courseTitle": "Introduction to Web Development",
        "timestamp": "2024-01-15T10:30:00.000Z",
        "sessionSeconds": 2700,
        "score": 85
      }
    ],
    "total": 1
  }
}
```

---

### 4.3 Export Activity Data
Downloads activity data as CSV.

**Endpoint:** `GET /activity/export`

**Headers:** `Authorization: Bearer <token>`

**Response:** CSV file download

**CSV Format:**
```csv
Date,Time,Event Type,Course,Lesson,Duration (minutes),Score
1/15/2024,10:30:00 AM,lesson_completed,"Introduction to Web Development","HTML Basics",45,85
```

---

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "fieldName": "Error message"
  }
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Access denied. No token provided."
}
```

### 403 Forbidden
```json
{
  "success": false,
  "message": "Access denied. Required role: mentor"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "message": "Internal server error"
}
```

---

## Rate Limiting
Currently no rate limiting is implemented. In production, consider:
- 100 requests per 15 minutes per IP
- 1000 requests per hour per authenticated user

---

## Best Practices

1. **Always include Authorization header** for protected endpoints
2. **Handle token expiration** - Redirect to login on 401
3. **Validate input** before sending requests
4. **Use HTTPS** in production
5. **Store tokens securely** - Use httpOnly cookies or secure storage
6. **Implement retry logic** for network failures
7. **Cache dashboard data** to reduce API calls

---

## Example Postman Collection

```json
{
  "info": {
    "name": "Progressive Student Dashboard API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Auth",
      "item": [
        {
          "name": "Register",
          "request": {
            "method": "POST",
            "header": [],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"name\": \"Test User\",\n  \"email\": \"test@example.com\",\n  \"password\": \"password123\",\n  \"role\": \"student\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": {
              "raw": "http://localhost:5000/api/auth/register",
              "protocol": "http",
              "host": ["localhost"],
              "port": "5000",
              "path": ["api", "auth", "register"]
            }
          }
        }
      ]
    }
  ]
}
```
