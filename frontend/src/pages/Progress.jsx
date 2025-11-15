import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Chip
} from '@mui/material';
import {
  TrendingUp,
  CheckCircle,
  Schedule,
  EmojiEvents,
  School,
  TimerOutlined
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { enrollmentAPI } from '../utils/api';
import EnhancedNavbar from '../components/EnhancedNavbar';

const Progress = () => {
  const [stats, setStats] = useState(null);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [timeRange, setTimeRange] = useState('all');

  useEffect(() => {
    loadProgressData();
  }, [timeRange]);

  const loadProgressData = async () => {
    try {
      setLoading(true);
      const [statsResponse, enrollmentsResponse] = await Promise.all([
        enrollmentAPI.getEnrollmentStats(),
        enrollmentAPI.getMyEnrollments()
      ]);

      setStats(statsResponse.data.stats);
      setEnrollments(enrollmentsResponse.data.enrollments || []);
    } catch (err) {
      setError('Failed to load progress data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box>
        <EnhancedNavbar />
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
          <CircularProgress />
        </Box>
      </Box>
    );
  }

  // Prepare chart data
  const statusData = [
    { name: 'Active', value: stats?.byStatus?.active || 0, color: '#3b82f6' },
    { name: 'Completed', value: stats?.byStatus?.completed || 0, color: '#10b981' },
    { name: 'Paused', value: stats?.byStatus?.paused || 0, color: '#ff9800' },
    { name: 'Dropped', value: stats?.byStatus?.dropped || 0, color: '#ef4444' }
  ].filter(item => item.value > 0);

  const progressData = enrollments
    .filter(enrollment => enrollment.course) // Only include enrollments with course data
    .map(enrollment => ({
      name: (enrollment.course?.title || 'Unknown Course').substring(0, 20),
      progress: enrollment.progress || 0,
      completed: enrollment.completedLessons?.length || 0,
      total: enrollment.totalLessons || 0
    }));

  // Calculate learning streak (simplified - based on last access)
  const calculateStreak = () => {
    const now = new Date();
    let streak = 0;
    
    const sortedEnrollments = [...enrollments].sort(
      (a, b) => new Date(b.lastAccessedAt) - new Date(a.lastAccessedAt)
    );

    for (const enrollment of sortedEnrollments) {
      const lastAccess = new Date(enrollment.lastAccessedAt);
      const daysDiff = Math.floor((now - lastAccess) / (1000 * 60 * 60 * 24));
      
      if (daysDiff <= 1) {
        streak++;
      } else {
        break;
      }
    }
    
    return streak;
  };

  const totalLessons = enrollments.reduce((sum, e) => sum + (e.totalLessons || 0), 0);
  const completedLessons = enrollments.reduce((sum, e) => sum + (e.completedLessons?.length || 0), 0);
  const averageProgress = enrollments.length > 0
    ? Math.round(enrollments.reduce((sum, e) => sum + e.progress, 0) / enrollments.length)
    : 0;
  const learningStreak = calculateStreak();

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
      <EnhancedNavbar />
      
      <Container maxWidth="lg" sx={{ py: 4 }}>
        {/* Header */}
        <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 600, color: '#232536', mb: 1 }}>
              Learning Progress
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Track your performance and achievements
            </Typography>
          </Box>

          <FormControl sx={{ minWidth: 150 }}>
            <InputLabel>Time Range</InputLabel>
            <Select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              label="Time Range"
            >
              <MenuItem value="week">Last Week</MenuItem>
              <MenuItem value="month">Last Month</MenuItem>
              <MenuItem value="all">All Time</MenuItem>
            </Select>
          </FormControl>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        {/* Key Metrics */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 2, height: '100%' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <School sx={{ fontSize: 40, color: '#3b82f6', mr: 2 }} />
                  <Box>
                    <Typography variant="h4" sx={{ fontWeight: 600 }}>
                      {stats?.totalEnrollments || 0}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Total Courses
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 2, height: '100%' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <CheckCircle sx={{ fontSize: 40, color: '#10b981', mr: 2 }} />
                  <Box>
                    <Typography variant="h4" sx={{ fontWeight: 600 }}>
                      {completedLessons}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Lessons Completed
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 2, height: '100%' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <TrendingUp sx={{ fontSize: 40, color: '#ff9800', mr: 2 }} />
                  <Box>
                    <Typography variant="h4" sx={{ fontWeight: 600 }}>
                      {averageProgress}%
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Avg Progress
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 2, height: '100%' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <TimerOutlined sx={{ fontSize: 40, color: '#8b5cf6', mr: 2 }} />
                  <Box>
                    <Typography variant="h4" sx={{ fontWeight: 600 }}>
                      {learningStreak}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Day Streak
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <Grid container spacing={3}>
          {/* Course Progress Chart */}
          <Grid item xs={12} lg={8}>
            <Paper sx={{ p: 3, borderRadius: 2 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
                Course Progress Overview
              </Typography>
              
              {progressData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={progressData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="progress" fill="#3b82f6" name="Progress %" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <Box sx={{ textAlign: 'center', py: 8 }}>
                  <Typography color="text.secondary">
                    No enrollment data available
                  </Typography>
                </Box>
              )}
            </Paper>
          </Grid>

          {/* Status Distribution */}
          <Grid item xs={12} lg={4}>
            <Paper sx={{ p: 3, borderRadius: 2 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
                Course Status
              </Typography>
              
              {statusData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <Box sx={{ textAlign: 'center', py: 8 }}>
                  <Typography color="text.secondary">
                    No status data available
                  </Typography>
                </Box>
              )}
            </Paper>
          </Grid>

          {/* Recent Activity */}
          <Grid item xs={12}>
            <Paper sx={{ p: 3, borderRadius: 2 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
                Recent Activity
              </Typography>
              
              {enrollments.length > 0 ? (
                <Grid container spacing={2}>
                  {enrollments.slice(0, 4).map((enrollment) => (
                    <Grid item xs={12} sm={6} md={3} key={enrollment._id}>
                      <Box
                        sx={{
                          p: 2,
                          borderRadius: 2,
                          backgroundColor: '#f9fafb',
                          border: '1px solid #e2e8f0',
                        }}
                      >
                        <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                          {enrollment.course?.title || 'Unknown Course'}
                        </Typography>
                        
                        <Box sx={{ display: 'flex', gap: 0.5, mb: 2 }}>
                          <Chip
                            label={enrollment.status}
                            size="small"
                            color={enrollment.status === 'completed' ? 'success' : 'primary'}
                          />
                        </Box>

                        <Box sx={{ mb: 1 }}>
                          <Typography variant="caption" color="text.secondary">
                            Progress
                          </Typography>
                          <Typography variant="h6" sx={{ fontWeight: 600 }}>
                            {enrollment.progress}%
                          </Typography>
                        </Box>

                        <Typography variant="caption" color="text.secondary">
                          Last accessed: {new Date(enrollment.lastAccessedAt).toLocaleDateString()}
                        </Typography>
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              ) : (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Typography color="text.secondary">
                    No recent activity
                  </Typography>
                </Box>
              )}
            </Paper>
          </Grid>

          {/* Achievements Summary */}
          <Grid item xs={12}>
            <Paper sx={{ p: 3, borderRadius: 2 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
                Achievements
              </Typography>
              
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6} md={3}>
                  <Box sx={{ textAlign: 'center' }}>
                    <EmojiEvents sx={{ fontSize: 60, color: '#ffda1b', mb: 1 }} />
                    <Typography variant="h4" sx={{ fontWeight: 600 }}>
                      {stats?.byStatus?.completed || 0}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Courses Completed
                    </Typography>
                  </Box>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                  <Box sx={{ textAlign: 'center' }}>
                    <CheckCircle sx={{ fontSize: 60, color: '#10b981', mb: 1 }} />
                    <Typography variant="h4" sx={{ fontWeight: 600 }}>
                      {completedLessons}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Total Lessons
                    </Typography>
                  </Box>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Schedule sx={{ fontSize: 60, color: '#3b82f6', mb: 1 }} />
                    <Typography variant="h4" sx={{ fontWeight: 600 }}>
                      {totalLessons - completedLessons}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Lessons Remaining
                    </Typography>
                  </Box>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                  <Box sx={{ textAlign: 'center' }}>
                    <TrendingUp sx={{ fontSize: 60, color: '#8b5cf6', mb: 1 }} />
                    <Typography variant="h4" sx={{ fontWeight: 600 }}>
                      {learningStreak}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Day Streak
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default Progress;
