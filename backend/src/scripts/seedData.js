require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Course = require('../models/Course');
const Lesson = require('../models/Lesson');
const ActivityEvent = require('../models/ActivityEvent');

const connectDB = async () => {
  const mongoURI = process.env.MONGO_URI || process.env.MONGO_URI_LOCAL;
  await mongoose.connect(mongoURI);
  console.log('MongoDB Connected for seeding');
};

const clearDatabase = async () => {
  await User.deleteMany({});
  await Course.deleteMany({});
  await Lesson.deleteMany({});
  await ActivityEvent.deleteMany({});
  console.log('Database cleared');
};

const seedUsers = async () => {
  const users = [
    {
      name: 'John Student',
      email: 'student1@example.com',
      password: 'password123',
      role: 'student'
    },
    {
      name: 'Sarah Learner',
      email: 'student2@example.com',
      password: 'password123',
      role: 'student'
    },
    {
      name: 'Mike Anderson',
      email: 'student3@example.com',
      password: 'password123',
      role: 'student'
    },
    {
      name: 'Emma Wilson',
      email: 'student4@example.com',
      password: 'password123',
      role: 'student'
    },
    {
      name: 'Dr. Jane Mentor',
      email: 'mentor@example.com',
      password: 'password123',
      role: 'mentor'
    }
  ];

  const createdUsers = await User.create(users);
  console.log(`Created ${createdUsers.length} users`);
  return createdUsers;
};

const seedCourses = async () => {
  const courses = [
    {
      title: 'Introduction to Web Development',
      description: 'Learn the fundamentals of web development including HTML, CSS, and JavaScript',
      difficulty: 'beginner',
      topics: ['HTML', 'CSS', 'JavaScript', 'Web Design'],
      estimatedDuration: 40
    },
    {
      title: 'Advanced React Development',
      description: 'Master React hooks, context, and advanced patterns for building scalable applications',
      difficulty: 'advanced',
      topics: ['React', 'Hooks', 'State Management', 'Performance'],
      estimatedDuration: 60
    },
    {
      title: 'Database Design with MongoDB',
      description: 'Comprehensive guide to NoSQL databases and MongoDB operations',
      difficulty: 'intermediate',
      topics: ['MongoDB', 'NoSQL', 'Database Design', 'Aggregation'],
      estimatedDuration: 35
    },
    {
      title: 'Node.js Backend Development',
      description: 'Build RESTful APIs and backend services with Node.js and Express',
      difficulty: 'intermediate',
      topics: ['Node.js', 'Express', 'REST API', 'Authentication'],
      estimatedDuration: 50
    }
  ];

  const createdCourses = await Course.create(courses);
  console.log(`Created ${createdCourses.length} courses`);
  return createdCourses;
};

const seedLessons = async (courses) => {
  const lessonsData = [
    // Introduction to Web Development lessons
    {
      course: courses[0]._id,
      title: 'HTML Basics',
      description: 'Learn HTML tags, attributes, and document structure',
      durationEstimate: 45,
      order: 1,
      content: 'Understanding HTML structure and semantic markup'
    },
    {
      course: courses[0]._id,
      title: 'CSS Fundamentals',
      description: 'Master CSS selectors, properties, and layouts',
      durationEstimate: 60,
      order: 2,
      content: 'Learn to style web pages with CSS'
    },
    {
      course: courses[0]._id,
      title: 'JavaScript Essentials',
      description: 'Introduction to JavaScript programming',
      durationEstimate: 75,
      order: 3,
      content: 'Variables, functions, and DOM manipulation'
    },
    {
      course: courses[0]._id,
      title: 'Responsive Design',
      description: 'Create mobile-friendly websites',
      durationEstimate: 50,
      order: 4,
      content: 'Media queries and responsive layouts'
    },
    // Advanced React Development lessons
    {
      course: courses[1]._id,
      title: 'React Hooks Deep Dive',
      description: 'Master useState, useEffect, and custom hooks',
      durationEstimate: 90,
      order: 1,
      content: 'Advanced hook patterns and best practices'
    },
    {
      course: courses[1]._id,
      title: 'Context API and State Management',
      description: 'Global state management with Context',
      durationEstimate: 80,
      order: 2,
      content: 'Context providers and consumers'
    },
    {
      course: courses[1]._id,
      title: 'Performance Optimization',
      description: 'Optimize React applications for speed',
      durationEstimate: 70,
      order: 3,
      content: 'React.memo, useMemo, and useCallback'
    },
    // Database Design with MongoDB lessons
    {
      course: courses[2]._id,
      title: 'MongoDB Fundamentals',
      description: 'Introduction to MongoDB and document databases',
      durationEstimate: 55,
      order: 1,
      content: 'Collections, documents, and CRUD operations'
    },
    {
      course: courses[2]._id,
      title: 'Schema Design Patterns',
      description: 'Best practices for MongoDB schema design',
      durationEstimate: 65,
      order: 2,
      content: 'Embedding vs referencing data'
    },
    {
      course: courses[2]._id,
      title: 'Aggregation Pipeline',
      description: 'Complex queries with aggregation',
      durationEstimate: 75,
      order: 3,
      content: 'Match, group, and project stages'
    },
    // Node.js Backend Development lessons
    {
      course: courses[3]._id,
      title: 'Express.js Basics',
      description: 'Build your first Express server',
      durationEstimate: 60,
      order: 1,
      content: 'Routes, middleware, and request handling'
    },
    {
      course: courses[3]._id,
      title: 'REST API Design',
      description: 'Design RESTful web services',
      durationEstimate: 70,
      order: 2,
      content: 'HTTP methods, status codes, and best practices'
    },
    {
      course: courses[3]._id,
      title: 'Authentication & Security',
      description: 'Implement JWT authentication',
      durationEstimate: 85,
      order: 3,
      content: 'JWT tokens, password hashing, and security'
    }
  ];

  const createdLessons = await Lesson.create(lessonsData);
  console.log(`Created ${createdLessons.length} lessons`);
  return createdLessons;
};

const seedActivityEvents = async (users, lessons) => {
  const students = users.filter(u => u.role === 'student');
  const activities = [];

  // Generate realistic activity data for the past 30 days
  const now = new Date();
  
  for (const student of students) {
    // Each student has different learning patterns
    const studentLessonCount = Math.floor(Math.random() * 8) + 5; // 5-12 lessons
    const shuffledLessons = [...lessons].sort(() => Math.random() - 0.5);
    const studentLessons = shuffledLessons.slice(0, studentLessonCount);

    for (let i = 0; i < studentLessons.length; i++) {
      const lesson = studentLessons[i];
      
      // Random day in the past 30 days
      const daysAgo = Math.floor(Math.random() * 30);
      const activityDate = new Date(now);
      activityDate.setDate(activityDate.getDate() - daysAgo);
      activityDate.setHours(Math.floor(Math.random() * 12) + 8); // 8 AM - 8 PM

      // Lesson started
      activities.push({
        user: student._id,
        lesson: lesson._id,
        eventType: 'lesson_started',
        timestamp: new Date(activityDate),
        sessionSeconds: 0
      });

      // Study session (60-90% of lessons have study sessions)
      if (Math.random() < 0.75) {
        const sessionDate = new Date(activityDate);
        sessionDate.setMinutes(sessionDate.getMinutes() + 5);
        const studyDuration = Math.floor(Math.random() * lesson.durationEstimate * 60) + 300; // At least 5 minutes

        activities.push({
          user: student._id,
          lesson: lesson._id,
          eventType: 'study_session',
          timestamp: sessionDate,
          sessionSeconds: studyDuration
        });
      }

      // Lesson completed (70-85% completion rate)
      if (Math.random() < 0.75) {
        const completionDate = new Date(activityDate);
        completionDate.setHours(completionDate.getHours() + 1);
        const score = Math.floor(Math.random() * 30) + 70; // 70-100 score

        activities.push({
          user: student._id,
          lesson: lesson._id,
          eventType: 'lesson_completed',
          timestamp: completionDate,
          sessionSeconds: 0,
          score
        });
      }
    }
  }

  const createdActivities = await ActivityEvent.create(activities);
  console.log(`Created ${createdActivities.length} activity events`);
  return createdActivities;
};

const seedDatabase = async () => {
  try {
    console.log('Starting database seed...\n');

    await connectDB();
    await clearDatabase();

    const users = await seedUsers();
    const courses = await seedCourses();
    const lessons = await seedLessons(courses);
    await seedActivityEvents(users, lessons);

    console.log('\n✅ Database seeded successfully!');
    console.log('\nDemo Login Credentials:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Student Account:');
    console.log('  Email: student1@example.com');
    console.log('  Password: password123');
    console.log('\nMentor Account:');
    console.log('  Email: mentor@example.com');
    console.log('  Password: password123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

// Run seed
seedDatabase();
