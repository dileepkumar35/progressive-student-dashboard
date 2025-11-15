import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add auth token to requests (check both student and mentor sessions)
api.interceptors.request.use(
  (config) => {
    // Try to get token from current role or any available session
    let token = null;
    
    // Check student session
    const studentToken = localStorage.getItem('token_student');
    const studentUser = localStorage.getItem('user_student');
    
    // Check mentor session
    const mentorToken = localStorage.getItem('token_mentor');
    const mentorUser = localStorage.getItem('user_mentor');
    
    // Determine which token to use based on the request path
    if (config.url.includes('/mentor')) {
      // Mentor endpoints - use mentor token
      token = mentorToken;
    } else if (config.url.includes('/dashboard') && !config.url.includes('/mentor')) {
      // Student dashboard - use student token
      token = studentToken;
    } else {
      // For other requests, use any available token (prefer current context)
      token = studentToken || mentorToken;
    }
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle responses and errors
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const errorMessage = error.response?.data?.message || error.message || 'An error occurred';
    const errors = error.response?.data?.errors || {};
    
    // Only redirect on 401 if we're NOT on the login/register page
    // (401 on login means invalid credentials, not expired token)
    if (error.response?.status === 401 && !error.config?.url.includes('/auth/')) {
      // On 401 for protected routes, check which session is invalid and clear it
      const requestUrl = error.config?.url || '';
      if (requestUrl.includes('/mentor')) {
        localStorage.removeItem('token_mentor');
        localStorage.removeItem('user_mentor');
      } else {
        localStorage.removeItem('token_student');
        localStorage.removeItem('user_student');
      }
      window.location.href = '/login';
    }
    
    // Create error object that preserves response data
    const customError = new Error(errorMessage);
    customError.response = error.response;
    customError.errors = errors;
    customError.statusCode = error.response?.status;
    customError.originalError = error;
    
    return Promise.reject(customError);
  }
);

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getCurrentUser: () => api.get('/auth/me')
};

// Dashboard API
export const dashboardAPI = {
  getStudentDashboard: () => api.get('/dashboard'),
  getMentorDashboard: () => api.get('/dashboard/mentor'),
  getStudentTimeline: (studentId) => api.get(`/dashboard/mentor/student/${studentId}`)
};

// Course API
export const courseAPI = {
  getAllCourses: () => api.get('/courses'),
  getCourseById: (id) => api.get(`/courses/${id}`),
  createCourse: (data) => api.post('/courses', data)
};

// Enrollment API
export const enrollmentAPI = {
  enrollInCourse: (courseId) => api.post('/enrollments', { courseId }),
  getMyEnrollments: (status) => api.get('/enrollments', { params: { status } }),
  getEnrollmentById: (id) => api.get(`/enrollments/${id}`),
  getEnrollmentStats: () => api.get('/enrollments/stats'),
  updateStatus: (id, status) => api.put(`/enrollments/${id}/status`, { status }),
  completeLesson: (id, lessonId) => api.post(`/enrollments/${id}/complete-lesson`, { lessonId }),
  submitReview: (id, rating, review) => api.post(`/enrollments/${id}/review`, { rating, review }),
  trackStudyTime: (id, data) => api.post(`/enrollments/${id}/track-time`, data)
};

// Activity API
export const activityAPI = {
  recordActivity: (data) => api.post('/activity', data),
  getActivityHistory: (params) => api.get('/activity', { params }),
  exportActivityData: async () => {
    // Get student token for activity export
    const token = localStorage.getItem('token_student') || localStorage.getItem('token_mentor');
    const response = await fetch(`${API_URL}/activity/export`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `activity-report-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }
};

export default api;
