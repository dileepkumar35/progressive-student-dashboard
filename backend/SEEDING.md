# Database Seeding Script

This script populates your MongoDB database with sample data for development and testing.

## What Gets Seeded

### Users (5 total)
- **3 Student Accounts**: Pre-configured with email and password
- **2 Mentor Accounts**: For testing mentor dashboard features

### Courses (6 total)
1. **JavaScript Fundamentals** - Beginner level (8 lessons)
2. **React for Beginners** - Intermediate level (9 lessons)
3. **Node.js Backend Development** - Intermediate level (9 lessons)
4. **Advanced JavaScript** - Advanced level (8 lessons)
5. **Web Design Fundamentals** - Beginner level (8 lessons)
6. **Full Stack Web Development** - Advanced level (8 lessons)

### Lessons (50 total)
Each course has multiple lessons with:
- Title and description
- Duration estimates (30-70 minutes)
- Sequential ordering within courses
- Content templates

### Enrollments (6-9 total)
- Each student enrolls in 2-3 random courses
- Varied progress levels (0-100%)
- Random completion states (active, completed)
- Certificates issued for completed courses
- Ratings and reviews for completed courses

### Activity Events (varies)
- Lesson completion events
- Session duration tracking
- Score records (60-100 range)
- Timestamps spread across the last 7 days

## How to Run

### Option 1: Direct Node.js
```bash
cd backend
node scripts/seedDatabase.js
```

### Option 2: npm script (recommended)
Add this to your `package.json`:
```json
"scripts": {
  "seed": "node scripts/seedDatabase.js"
}
```

Then run:
```bash
npm run seed
```

### Option 3: Using Makefile
Add this to your Makefile:
```makefile
seed:
	cd backend && npm run seed

seed-fresh:
	cd backend && npm run seed
```

## Prerequisites

Make sure you have:
1. MongoDB running locally or connection string in `.env`
2. `.env` file configured with `MONGODB_URI`
3. All dependencies installed: `npm install`

## Test Credentials

After seeding, use these credentials to login:

### Student Accounts
- Email: `student1@example.com` | Password: `password123`
- Email: `student2@example.com` | Password: `password123`
- Email: `student3@example.com` | Password: `password123`

### Mentor Accounts
- Email: `mentor1@example.com` | Password: `password123`
- Email: `mentor2@example.com` | Password: `password123`

## Database Reset

The script automatically clears all existing data before seeding, so:
- ✅ Safe to run multiple times
- ⚠️ Previous data will be lost
- 🔄 Always creates fresh data

## Expected Output

```
🌱 Starting database seeding...

🗑️  Clearing existing data...
✅ Existing data cleared

👥 Creating users...
✅ 5 users created

📚 Creating courses and lessons...
   ✅ 8 lessons created for "JavaScript Fundamentals"
   ✅ 9 lessons created for "React for Beginners"
   ... (more courses)

📋 Creating enrollments...
✅ 6 enrollments created

📊 Creating activity events...
✅ 15 activity events created

📊 SEEDING SUMMARY
==================
✅ Users: 5
✅ Courses: 6
✅ Lessons: 50
✅ Enrollments: 6
✅ Activity Events: 15

🎉 Database seeding completed successfully!
```

## What Data Is Generated

### User Data
- Full names
- Email addresses
- Role (student/mentor)
- Hashed passwords

### Course Data
- Titles, descriptions
- Difficulty levels (beginner/intermediate/advanced)
- Topics (tags)
- Estimated duration in hours

### Lesson Data
- Sequential ordering per course
- Unique titles and descriptions
- Duration estimates
- Auto-generated content

### Enrollment Data
- Student to course relationships
- Random progress (0-100%)
- Completed lessons tracking
- Last accessed timestamps
- Certificate issuance for 100% progress
- Ratings and reviews for completed courses

### Activity Events
- User lesson completions
- Session durations
- Performance scores
- Timestamps (spread across last 7 days)

## Troubleshooting

### "MongoDB connection error"
- Make sure MongoDB is running
- Check `MONGODB_URI` in `.env`
- Default: `mongodb://localhost:27017/student-dashboard`

### "Cannot find module"
- Run `npm install` first
- Check all dependencies are installed

### Port already in use
- Change MongoDB port in `.env`
- Or kill the process using the port

## Notes

- ✅ Passwords are bcrypted before storing
- ✅ All relationships are properly set up
- ✅ Compound indexes are utilized
- ✅ Data is realistic and properly distributed
- ✅ Can be run multiple times safely
