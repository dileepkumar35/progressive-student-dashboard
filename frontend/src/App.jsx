import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/StudentDashboard';
import MentorDashboard from './pages/MentorDashboard';
import CourseCatalog from './pages/CourseCatalog';
import MyCourses from './pages/MyCourses';
import CourseDetail from './pages/CourseDetail';
import Progress from './pages/Progress';
import Assessments from './pages/Assessments';
import Achievements from './pages/Achievements';
import Profile from './pages/Profile';
import Settings from './pages/Settings';

const theme = createTheme({
  palette: {
    primary: {
      main: '#ffda1b',
      contrastText: '#232536',
    },
    secondary: {
      main: '#232536',
      contrastText: '#ffffff',
    },
    background: {
      default: '#f9fafb',
      paper: '#ffffff',
    },
    text: {
      primary: '#232536',
      secondary: '#4b5563',
    },
  },
  typography: {
    fontFamily: 'Inter, sans-serif',
  },
});

const DashboardRouter = () => {
  const { user } = useAuth();
  
  if (!user) return <Navigate to="/login" replace />;
  
  return user.role === 'mentor' ? (
    <Navigate to="/mentor/dashboard" replace />
  ) : (
    <Navigate to="/student/dashboard" replace />
  );
};

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            <Route
              path="/student/dashboard"
              element={
                <ProtectedRoute requiredRole="student">
                  <StudentDashboard />
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/courses"
              element={
                <ProtectedRoute requiredRole="student">
                  <CourseCatalog />
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/my-courses"
              element={
                <ProtectedRoute requiredRole="student">
                  <MyCourses />
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/my-courses/:id"
              element={
                <ProtectedRoute requiredRole="student">
                  <CourseDetail />
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/progress"
              element={
                <ProtectedRoute requiredRole="student">
                  <Progress />
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/assessments"
              element={
                <ProtectedRoute requiredRole="student">
                  <Assessments />
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/achievements"
              element={
                <ProtectedRoute requiredRole="student">
                  <Achievements />
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/profile"
              element={
                <ProtectedRoute requiredRole="student">
                  <Profile />
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/settings"
              element={
                <ProtectedRoute requiredRole="student">
                  <Settings />
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/mentor/dashboard"
              element={
                <ProtectedRoute requiredRole="mentor">
                  <MentorDashboard />
                </ProtectedRoute>
              }
            />
            
            <Route path="/dashboard" element={<DashboardRouter />} />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
