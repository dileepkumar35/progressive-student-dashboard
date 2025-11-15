const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');
const User = require('../models/User');
const Course = require('../models/Course');
const Lesson = require('../models/Lesson');
const ActivityEvent = require('../models/ActivityEvent');

let authToken;
let studentUser;
let mentorUser;
let testCourse;
let testLesson;

beforeAll(async () => {
  // Connect to test database
  const mongoURI = process.env.MONGO_URI_TEST || 'mongodb://localhost:27017/psd-test';
  await mongoose.connect(mongoURI);
});

afterAll(async () => {
  await mongoose.connection.close();
});

beforeEach(async () => {
  // Clear database before each test
  await User.deleteMany({});
  await Course.deleteMany({});
  await Lesson.deleteMany({});
  await ActivityEvent.deleteMany({});
});

describe('Auth Routes', () => {
  describe('POST /api/auth/register', () => {
    it('should register a new student', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Test Student',
          email: 'test@student.com',
          password: 'password123',
          role: 'student'
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toBeDefined();
      expect(res.body.data.user.email).toBe('test@student.com');
      expect(res.body.data.user.role).toBe('student');
    });

    it('should not register user with invalid email', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Test Student',
          email: 'invalid-email',
          password: 'password123',
          role: 'student'
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should not register user with duplicate email', async () => {
      await User.create({
        name: 'Existing User',
        email: 'existing@test.com',
        password: 'password123',
        role: 'student'
      });

      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'New User',
          email: 'existing@test.com',
          password: 'password123',
          role: 'student'
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await User.create({
        name: 'Test Student',
        email: 'test@student.com',
        password: 'password123',
        role: 'student'
      });
    });

    it('should login with correct credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@student.com',
          password: 'password123'
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toBeDefined();
      expect(res.body.data.user.email).toBe('test@student.com');
    });

    it('should not login with incorrect password', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@student.com',
          password: 'wrongpassword'
        });

      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should not login with non-existent email', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'nonexistent@test.com',
          password: 'password123'
        });

      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/auth/me', () => {
    beforeEach(async () => {
      const user = await User.create({
        name: 'Test Student',
        email: 'test@student.com',
        password: 'password123',
        role: 'student'
      });

      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@student.com',
          password: 'password123'
        });

      authToken = loginRes.body.data.token;
    });

    it('should get current user with valid token', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.email).toBe('test@student.com');
    });

    it('should not get user without token', async () => {
      const res = await request(app)
        .get('/api/auth/me');

      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should not get user with invalid token', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid-token');

      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });
});

describe('Dashboard Routes', () => {
  beforeEach(async () => {
    // Create test users
    studentUser = await User.create({
      name: 'Test Student',
      email: 'student@test.com',
      password: 'password123',
      role: 'student'
    });

    mentorUser = await User.create({
      name: 'Test Mentor',
      email: 'mentor@test.com',
      password: 'password123',
      role: 'mentor'
    });

    // Create test course and lesson
    testCourse = await Course.create({
      title: 'Test Course',
      description: 'A test course',
      difficulty: 'beginner',
      topics: ['Testing'],
      estimatedDuration: 10
    });

    testLesson = await Lesson.create({
      course: testCourse._id,
      title: 'Test Lesson',
      description: 'A test lesson',
      durationEstimate: 30,
      order: 1,
      content: 'Test content'
    });

    // Create some activity events
    await ActivityEvent.create([
      {
        user: studentUser._id,
        lesson: testLesson._id,
        eventType: 'lesson_started',
        sessionSeconds: 1800,
        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
      },
      {
        user: studentUser._id,
        lesson: testLesson._id,
        eventType: 'lesson_completed',
        sessionSeconds: 1800,
        score: 85,
        timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
      }
    ]);

    // Login and get token
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'student@test.com',
        password: 'password123'
      });

    authToken = loginRes.body.data.token;
  });

  describe('GET /api/dashboard', () => {
    it('should get student dashboard data', async () => {
      const res = await request(app)
        .get('/api/dashboard')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('summary');
      expect(res.body.data).toHaveProperty('timeSeries');
      expect(res.body.data).toHaveProperty('courseProgress');
      expect(res.body.data).toHaveProperty('recentActivity');
      expect(res.body.data).toHaveProperty('recommendations');
      expect(res.body.data.summary.completedLessons).toBeGreaterThanOrEqual(1);
      expect(res.body.data.summary.totalStudyTime).toBeGreaterThan(0);
    });

    it('should not get dashboard without authentication', async () => {
      const res = await request(app)
        .get('/api/dashboard');

      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/dashboard/mentor', () => {
    beforeEach(async () => {
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'mentor@test.com',
          password: 'password123'
        });

      authToken = loginRes.body.data.token;
    });

    it('should get mentor dashboard data', async () => {
      const res = await request(app)
        .get('/api/dashboard/mentor')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('summary');
      expect(res.body.data).toHaveProperty('students');
      expect(res.body.data).toHaveProperty('progressDistribution');
    });

    it('should not allow student to access mentor dashboard', async () => {
      const studentLoginRes = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'student@test.com',
          password: 'password123'
        });

      const studentToken = studentLoginRes.body.data.token;

      const res = await request(app)
        .get('/api/dashboard/mentor')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.statusCode).toBe(403);
      expect(res.body.success).toBe(false);
    });
  });
});

describe('Activity Routes', () => {
  beforeEach(async () => {
    studentUser = await User.create({
      name: 'Test Student',
      email: 'student@test.com',
      password: 'password123',
      role: 'student'
    });

    testCourse = await Course.create({
      title: 'Test Course',
      description: 'A test course',
      difficulty: 'beginner',
      topics: ['Testing'],
      estimatedDuration: 10
    });

    testLesson = await Lesson.create({
      course: testCourse._id,
      title: 'Test Lesson',
      description: 'A test lesson',
      durationEstimate: 30,
      order: 1,
      content: 'Test content'
    });

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'student@test.com',
        password: 'password123'
      });

    authToken = loginRes.body.data.token;
  });

  describe('POST /api/activity', () => {
    it('should create activity event', async () => {
      const res = await request(app)
        .post('/api/activity')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          lessonId: testLesson._id.toString(),
          eventType: 'lesson_started',
          sessionSeconds: 1200
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('_id');
      expect(res.body.data.eventType).toBe('lesson_started');
      expect(res.body.data.sessionSeconds).toBe(1200);
    });

    it('should not create activity with invalid event type', async () => {
      const res = await request(app)
        .post('/api/activity')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          lessonId: testLesson._id.toString(),
          eventType: 'invalid_type',
          sessionSeconds: 1200
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/activity', () => {
    beforeEach(async () => {
      await ActivityEvent.create({
        user: studentUser._id,
        lesson: testLesson._id,
        eventType: 'lesson_started',
        sessionSeconds: 1200
      });
    });

    it('should get user activity history', async () => {
      const res = await request(app)
        .get('/api/activity')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);
    });
  });
});

describe('Course Routes', () => {
  beforeEach(async () => {
    studentUser = await User.create({
      name: 'Test Student',
      email: 'student@test.com',
      password: 'password123',
      role: 'student'
    });

    testCourse = await Course.create({
      title: 'Test Course',
      description: 'A test course',
      difficulty: 'beginner',
      topics: ['Testing'],
      estimatedDuration: 10
    });

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'student@test.com',
        password: 'password123'
      });

    authToken = loginRes.body.data.token;
  });

  describe('GET /api/courses', () => {
    it('should get all courses', async () => {
      const res = await request(app)
        .get('/api/courses')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);
    });
  });

  describe('GET /api/courses/:id', () => {
    it('should get course by id', async () => {
      const res = await request(app)
        .get(`/api/courses/${testCourse._id}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.title).toBe('Test Course');
    });

    it('should return 404 for non-existent course', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .get(`/api/courses/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.statusCode).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });
});
