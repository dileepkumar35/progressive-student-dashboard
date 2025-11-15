const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load .env from backend directory
dotenv.config({ path: path.join(__dirname, '../.env') });

// Import models
const Course = require('../src/models/Course');
const Lesson = require('../src/models/Lesson');

const MONGODB_URI = process.env.MONGO_URI;

// Enhanced sample data with more variety
const sampleCourses = [
  {
    title: 'JavaScript Fundamentals',
    description: 'Learn the basics of JavaScript programming language. Master variables, functions, loops, and objects.',
    difficulty: 'beginner',
    topics: ['Variables', 'Functions', 'Loops', 'Objects', 'Arrays'],
    estimatedDuration: 20
  },
  {
    title: 'React for Beginners',
    description: 'Get started with React.js. Learn components, state, props, and build interactive UIs.',
    difficulty: 'intermediate',
    topics: ['Components', 'State', 'Props', 'Hooks', 'JSX'],
    estimatedDuration: 30
  },
  {
    title: 'Node.js Backend Development',
    description: 'Build server-side applications with Node.js and Express. Learn REST APIs and database integration.',
    difficulty: 'intermediate',
    topics: ['Express', 'REST API', 'Middleware', 'Authentication', 'Database'],
    estimatedDuration: 40
  },
  {
    title: 'Advanced JavaScript',
    description: 'Master advanced JavaScript concepts like closures, prototypes, async/await, and design patterns.',
    difficulty: 'advanced',
    topics: ['Closures', 'Prototypes', 'Async/Await', 'Design Patterns', 'Testing'],
    estimatedDuration: 35
  },
  {
    title: 'Web Design Fundamentals',
    description: 'Learn HTML, CSS, and responsive design principles to create beautiful websites.',
    difficulty: 'beginner',
    topics: ['HTML', 'CSS', 'Responsive Design', 'Flexbox', 'Grid'],
    estimatedDuration: 25
  },
  {
    title: 'Full Stack Web Development',
    description: 'Complete guide to building full stack applications with frontend and backend technologies.',
    difficulty: 'advanced',
    topics: ['Frontend', 'Backend', 'Database', 'Deployment', 'DevOps'],
    estimatedDuration: 60
  },
  {
    title: 'Python for Data Science',
    description: 'Learn Python programming for data analysis, visualization, and machine learning basics.',
    difficulty: 'intermediate',
    topics: ['Python', 'Pandas', 'NumPy', 'Data Visualization', 'Machine Learning'],
    estimatedDuration: 45
  },
  {
    title: 'Mobile App Development with React Native',
    description: 'Build cross-platform mobile apps for iOS and Android using React Native.',
    difficulty: 'advanced',
    topics: ['React Native', 'Mobile UI', 'Navigation', 'Native Modules', 'Deployment'],
    estimatedDuration: 50
  },
  {
    title: 'TypeScript Essentials',
    description: 'Learn TypeScript to write type-safe JavaScript applications with better developer experience.',
    difficulty: 'intermediate',
    topics: ['Types', 'Interfaces', 'Generics', 'Decorators', 'Configuration'],
    estimatedDuration: 28
  },
  {
    title: 'Docker & Kubernetes for Developers',
    description: 'Master containerization and orchestration for modern application deployment.',
    difficulty: 'advanced',
    topics: ['Docker', 'Kubernetes', 'Containerization', 'Orchestration', 'CI/CD'],
    estimatedDuration: 38
  }
];

const getLessonsForCourse = (courseIndex, courseTitle) => {
  const lessonsData = [
    // JavaScript Fundamentals
    [
      { title: 'What is JavaScript?', description: 'Introduction to JavaScript and its uses in web development', durationEstimate: 30 },
      { title: 'Variables and Data Types', description: 'Learn about let, const, var and primitive data types', durationEstimate: 45 },
      { title: 'Operators and Expressions', description: 'Arithmetic, logical, and comparison operators', durationEstimate: 40 },
      { title: 'Control Flow: If-Else', description: 'Conditional statements and decision making', durationEstimate: 35 },
      { title: 'Loops: For and While', description: 'Repeating code with for and while loops', durationEstimate: 45 },
      { title: 'Functions and Scope', description: 'Writing functions and understanding variable scope', durationEstimate: 50 },
      { title: 'Arrays and Methods', description: 'Working with arrays and array methods', durationEstimate: 60 },
      { title: 'Objects and Properties', description: 'Creating and manipulating JavaScript objects', durationEstimate: 50 }
    ],
    // React for Beginners
    [
      { title: 'What is React?', description: 'Introduction to React and component-based architecture', durationEstimate: 30 },
      { title: 'JSX Syntax', description: 'Learn JSX syntax and how it transforms to JavaScript', durationEstimate: 40 },
      { title: 'Components: Functional and Class', description: 'Building functional and class components', durationEstimate: 45 },
      { title: 'Props: Passing Data', description: 'Passing data between components using props', durationEstimate: 35 },
      { title: 'State and Hooks', description: 'Managing component state with useState hook', durationEstimate: 50 },
      { title: 'Event Handling', description: 'Handling user interactions and events', durationEstimate: 40 },
      { title: 'Conditional Rendering', description: 'Rendering components conditionally', durationEstimate: 30 },
      { title: 'Lists and Keys', description: 'Rendering lists efficiently with keys', durationEstimate: 35 },
      { title: 'useEffect Hook', description: 'Managing side effects with useEffect', durationEstimate: 50 }
    ],
    // Node.js Backend Development
    [
      { title: 'Introduction to Node.js', description: 'What is Node.js and why use it', durationEstimate: 30 },
      { title: 'NPM and Packages', description: 'Managing dependencies with NPM', durationEstimate: 35 },
      { title: 'Express Framework Basics', description: 'Setting up Express and basic routing', durationEstimate: 45 },
      { title: 'Middleware in Express', description: 'Understanding and creating middleware', durationEstimate: 40 },
      { title: 'Routing and HTTP Methods', description: 'GET, POST, PUT, DELETE methods', durationEstimate: 45 },
      { title: 'Request and Response', description: 'Handling requests and sending responses', durationEstimate: 40 },
      { title: 'Error Handling', description: 'Error handling and validation', durationEstimate: 40 },
      { title: 'MongoDB Integration', description: 'Connecting to MongoDB with Mongoose', durationEstimate: 50 },
      { title: 'Authentication and JWT', description: 'User authentication with JSON Web Tokens', durationEstimate: 60 }
    ],
    // Advanced JavaScript
    [
      { title: 'Understanding Scope', description: 'Global, function, and block scope', durationEstimate: 40 },
      { title: 'Closures Deep Dive', description: 'Mastering closures and their use cases', durationEstimate: 50 },
      { title: 'The This Keyword', description: 'Understanding this binding in JavaScript', durationEstimate: 45 },
      { title: 'Prototypes and Inheritance', description: 'Prototype chain and object inheritance', durationEstimate: 55 },
      { title: 'Callbacks and Promises', description: 'Asynchronous programming with callbacks and promises', durationEstimate: 60 },
      { title: 'Async/Await', description: 'Writing asynchronous code with async/await', durationEstimate: 50 },
      { title: 'Error Handling Best Practices', description: 'Try-catch and error handling patterns', durationEstimate: 40 },
      { title: 'Design Patterns', description: 'Common design patterns in JavaScript', durationEstimate: 60 }
    ],
    // Web Design Fundamentals
    [
      { title: 'HTML Basics', description: 'HTML structure and semantic elements', durationEstimate: 40 },
      { title: 'Forms and Input', description: 'Creating forms and handling user input', durationEstimate: 35 },
      { title: 'CSS Fundamentals', description: 'Selectors, properties, and the box model', durationEstimate: 45 },
      { title: 'Flexbox Layout', description: 'Mastering Flexbox for flexible layouts', durationEstimate: 50 },
      { title: 'CSS Grid', description: 'Building layouts with CSS Grid', durationEstimate: 50 },
      { title: 'Responsive Design', description: 'Media queries and mobile-first approach', durationEstimate: 45 },
      { title: 'Animations and Transitions', description: 'Adding animations with CSS', durationEstimate: 40 },
      { title: 'Typography and Colors', description: 'Web typography and color theory', durationEstimate: 35 }
    ],
    // Full Stack Web Development
    [
      { title: 'Project Setup and Architecture', description: 'Planning and structuring a full stack project', durationEstimate: 50 },
      { title: 'Frontend Frameworks', description: 'React, Vue, or Angular for frontend', durationEstimate: 60 },
      { title: 'Backend with Node.js', description: 'Building scalable backend services', durationEstimate: 70 },
      { title: 'Database Design', description: 'Designing efficient database schemas', durationEstimate: 60 },
      { title: 'API Development', description: 'Creating RESTful APIs', durationEstimate: 60 },
      { title: 'Authentication and Authorization', description: 'Securing your application', durationEstimate: 70 },
      { title: 'Deployment', description: 'Deploying to production environments', durationEstimate: 60 },
      { title: 'Performance Optimization', description: 'Optimizing frontend and backend performance', durationEstimate: 60 }
    ],
    // Python for Data Science
    [
      { title: 'Python Basics Review', description: 'Quick review of Python fundamentals', durationEstimate: 35 },
      { title: 'NumPy Arrays', description: 'Working with numerical arrays in NumPy', durationEstimate: 45 },
      { title: 'Pandas DataFrames', description: 'Data manipulation with Pandas', durationEstimate: 50 },
      { title: 'Data Cleaning', description: 'Handling missing data and outliers', durationEstimate: 45 },
      { title: 'Data Visualization with Matplotlib', description: 'Creating plots and charts', durationEstimate: 40 },
      { title: 'Seaborn for Statistical Plots', description: 'Advanced visualization techniques', durationEstimate: 40 },
      { title: 'Introduction to Machine Learning', description: 'ML concepts and scikit-learn basics', durationEstimate: 55 },
      { title: 'Building Your First Model', description: 'Creating a predictive model', durationEstimate: 60 }
    ],
    // Mobile App Development with React Native
    [
      { title: 'React Native Setup', description: 'Installing and configuring React Native', durationEstimate: 40 },
      { title: 'Core Components', description: 'View, Text, Image, and other core components', durationEstimate: 45 },
      { title: 'Styling in React Native', description: 'StyleSheet and Flexbox for mobile', durationEstimate: 50 },
      { title: 'Navigation Basics', description: 'Stack and tab navigation', durationEstimate: 55 },
      { title: 'State Management', description: 'Managing app state with Context and Redux', durationEstimate: 60 },
      { title: 'API Integration', description: 'Fetching data from APIs', durationEstimate: 50 },
      { title: 'Native Modules', description: 'Accessing device features', durationEstimate: 55 },
      { title: 'Building and Publishing', description: 'Deploy to App Store and Play Store', durationEstimate: 65 }
    ],
    // TypeScript Essentials
    [
      { title: 'Why TypeScript?', description: 'Benefits of TypeScript over JavaScript', durationEstimate: 30 },
      { title: 'Basic Types', description: 'String, number, boolean, and more', durationEstimate: 35 },
      { title: 'Interfaces', description: 'Defining object shapes with interfaces', durationEstimate: 40 },
      { title: 'Type Aliases', description: 'Creating custom types', durationEstimate: 35 },
      { title: 'Generics', description: 'Writing reusable type-safe code', durationEstimate: 50 },
      { title: 'Enums and Literal Types', description: 'Restricting values to specific sets', durationEstimate: 35 },
      { title: 'TypeScript with React', description: 'Typing React components and hooks', durationEstimate: 55 },
      { title: 'Advanced Types', description: 'Utility types and conditional types', durationEstimate: 45 }
    ],
    // Docker & Kubernetes
    [
      { title: 'Introduction to Containerization', description: 'Why containers matter', durationEstimate: 35 },
      { title: 'Docker Basics', description: 'Images, containers, and Dockerfile', durationEstimate: 45 },
      { title: 'Docker Compose', description: 'Multi-container applications', durationEstimate: 40 },
      { title: 'Kubernetes Architecture', description: 'Pods, nodes, and clusters', durationEstimate: 50 },
      { title: 'Deployments and Services', description: 'Managing application deployments', durationEstimate: 55 },
      { title: 'ConfigMaps and Secrets', description: 'Managing configuration and sensitive data', durationEstimate: 45 },
      { title: 'Persistent Storage', description: 'Volumes and persistent volume claims', durationEstimate: 50 },
      { title: 'CI/CD with Kubernetes', description: 'Automated deployment pipelines', durationEstimate: 60 }
    ]
  ];

  return lessonsData[courseIndex] || [];
};

// Connect to MongoDB (FIXED - removed deprecated options)
const connectDB = async () => {
  try {
    console.log(`📡 Connecting to MongoDB: ${MONGODB_URI}\n`);
    await mongoose.connect(MONGODB_URI);
    console.log('✅ MongoDB connected successfully\n');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    console.error('Make sure MongoDB is running and MONGODB_URI is correct in your .env file');
    process.exit(1);
  }
};

// Seed database
const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...\n');

    // Test database connection
    console.log('🔍 Testing database connection...');
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log(`   Found ${collections.length} collections:`, collections.map(c => c.name).join(', '));
    
    // Check model schemas
    console.log('\n📋 Checking Course schema fields:');
    console.log('   ', Object.keys(Course.schema.paths).join(', '));
    console.log('\n📋 Checking Lesson schema fields:');
    console.log('   ', Object.keys(Lesson.schema.paths).join(', '));

    // Clear existing data
    console.log('\n🗑️  Clearing existing data...');
    
    try {
      const deletedLessons = await Lesson.deleteMany({});
      console.log(`   ✅ Lessons cleared (${deletedLessons.deletedCount} deleted)`);
    } catch (e) {
      console.log('   ⚠️  Error clearing lessons:', e.message);
    }

    try {
      const deletedCourses = await Course.deleteMany({});
      console.log(`   ✅ Courses cleared (${deletedCourses.deletedCount} deleted)`);
    } catch (e) {
      console.log('   ⚠️  Error clearing courses:', e.message);
    }
    console.log('✅ Clearing completed\n');

    // Create courses and lessons
    console.log('📚 Creating courses and lessons...');
    let totalLessonsCreated = 0;
    const createdCourses = [];

    for (let i = 0; i < sampleCourses.length; i++) {
      try {
        console.log(`\n   📝 Attempting to create: "${sampleCourses[i].title}"`);
        
        // Filter only fields that exist in schema
        const courseData = { ...sampleCourses[i] };
        console.log(`      Data:`, JSON.stringify(courseData, null, 2));
        
        const course = await Course.create(courseData);
        createdCourses.push(course);
        console.log(`   ✅ Course created with ID: ${course._id}`);

        // Verify course was saved
        const savedCourse = await Course.findById(course._id);
        if (!savedCourse) {
          console.error(`   ❌ ERROR: Course was created but not found in database!`);
          continue;
        }

        // Create lessons for this course
        const lessonsData = getLessonsForCourse(i, course.title);
        console.log(`      Creating ${lessonsData.length} lessons...`);
        
        const lessons = lessonsData.map((lesson, index) => ({
          course: course._id,
          title: lesson.title,
          description: lesson.description,
          durationEstimate: lesson.durationEstimate,
          order: index + 1,
          content: `# ${lesson.title}\n\n${lesson.description}\n\nThis is comprehensive content for ${lesson.title.toLowerCase()}. You will learn practical skills and best practices.\n\n## Key Takeaways\n- Understanding core concepts\n- Hands-on practice\n- Real-world applications\n\n## Resources\n- Documentation links\n- Practice exercises\n- Code examples`
        }));

        const createdLessons = await Lesson.insertMany(lessons);
        totalLessonsCreated += createdLessons.length;
        console.log(`      ✅ ${createdLessons.length} lessons created`);
      } catch (error) {
        console.error(`   ❌ Error creating course at index ${i}:`, error.message);
        console.error(`      Full error:`, error);
      }
    }
    console.log();

    // Verify data in database
    const courseCount = await Course.countDocuments();
    const lessonCount = await Lesson.countDocuments();

    console.log('📊 SEEDING SUMMARY');
    console.log('==================');
    console.log(`✅ Total Courses: ${courseCount}`);
    console.log(`✅ Total Lessons: ${lessonCount}`);

    if (courseCount > 0 && lessonCount > 0) {
      console.log('\n🎉 Database seeding completed successfully!\n');
      
      // Show sample course data
      const sampleCourse = await Course.findOne().lean();
      console.log('📌 Sample Course Data:');
      console.log(JSON.stringify(sampleCourse, null, 2));
    } else {
      console.log('\n⚠️  WARNING: No data was created! Check database connection.\n');
    }

  } catch (error) {
    console.error('❌ Seeding error:', error.message);
    console.error(error);
    process.exit(1);
  } finally {
    try {
      await mongoose.connection.close();
      console.log('\n🔌 MongoDB connection closed');
    } catch (e) {
      console.log('Connection already closed');
    }
  }
};

// Run seeding
(async () => {
  try {
    await connectDB();
    await seedDatabase();
  } catch (error) {
    console.error('❌ Fatal error:', error.message);
    process.exit(1);
  }
})();