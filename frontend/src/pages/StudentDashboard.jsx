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
  Chip,
  List,
  ListItem,
  ListItemText,
  LinearProgress,
  Button,
  Divider
} from '@mui/material';
import {
  TrendingUp,
  Timer,
  School,
  CheckCircle,
  Download,
  Lightbulb,
  Refresh,
  ShoppingCart
} from '@mui/icons-material';
import { LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useNavigate } from 'react-router-dom';
import { enrollmentAPI, activityAPI } from '../utils/api';
import EnhancedNavbar from '../components/EnhancedNavbar';

const COLORS = ['#ffda1b', '#232536', '#4b5563', '#9ca3af', '#d1d5db'];

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      
      // Fetch enrollments and activity data
      const enrollmentsRes = await enrollmentAPI.getMyEnrollments();
      const activityRes = await activityAPI.getActivityHistory({ limit: 100 });
      
      // API interceptor already extracts .data, so we get { enrollments: [...] } directly
      const enrollments = enrollmentsRes.data?.enrollments || enrollmentsRes.enrollments || [];
      const activities = activityRes.data?.activities || activityRes.activities || [];
      
      console.log('📊 Dashboard - Raw Enrollments:');
      enrollments.forEach((e, index) => {
        console.log(`  [${index}] ${e.course?.title}:`, {
          totalTimeSpent: e.totalTimeSpent || 0,
          completedLessons: e.completedLessons?.length || 0
        });
      });
      
      // Calculate summary
      const totalCourses = enrollments.length;
      const completedCourses = enrollments.filter(e => e.status === 'completed').length;
      const completedLessons = enrollments.reduce((sum, e) => sum + (e.completedLessons?.length || 0), 0);
      const totalStudyTime = enrollments.reduce((sum, e) => sum + (e.totalTimeSpent || 0), 0);
      
      console.log('📊 Dashboard - Calculated Summary:', {
        totalCourses,
        completedCourses,
        completedLessons,
        totalStudyTime
      });
      const averageProgress = enrollments.length > 0 
        ? Math.round(enrollments.reduce((sum, e) => sum + (e.progress || 0), 0) / enrollments.length)
        : 0;
      
      // Prepare course progress data
      const courseProgress = enrollments.map(enrollment => ({
        courseId: enrollment.courseId || enrollment.course?._id,
        courseTitle: enrollment.course?.title || enrollment.courseTitle || 'Untitled Course',
        completedLessons: enrollment.completedLessons?.length || 0,
        totalLessons: enrollment.totalLessons || 0,
        percentComplete: enrollment.progress || 0,
        timeSpent: enrollment.totalTimeSpent || 0
      }));
      
      console.log('📊 Dashboard - Course Progress Data:');
      courseProgress.forEach((c, index) => {
        console.log(`  [${index}] ${c.courseTitle}:`, {
          timeSpent: c.timeSpent,
          progress: c.percentComplete + '%'
        });
      });
      
      // Generate time series data from activities (group by date)
      const timeSeriesMap = {};
      activities.forEach(activity => {
        const date = new Date(activity.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        if (!timeSeriesMap[date]) {
          timeSeriesMap[date] = { date, studyTime: 0, completedLessons: 0 };
        }
        
        if (activity.eventType === 'study_session') {
          // sessionSeconds is in seconds, convert to minutes
          const minutes = Math.round((activity.sessionSeconds || 0) / 60);
          timeSeriesMap[date].studyTime += minutes;
        } else if (activity.eventType === 'lesson_completed') {
          timeSeriesMap[date].completedLessons += 1;
        }
      });
      
      const timeSeriesData = Object.values(timeSeriesMap).slice(-30); // Last 30 days
      
      // If no time series data, create placeholder
      if (timeSeriesData.length === 0) {
        for (let i = 29; i >= 0; i--) {
          const date = new Date();
          date.setDate(date.getDate() - i);
          timeSeriesData.push({
            date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            studyTime: 0,
            completedLessons: 0
          });
        }
      }
      
      // Prepare recent activity
      const recentActivity = activities.slice(0, 10).map(activity => ({
        lessonTitle: activity.lessonTitle || 'Lesson',
        courseTitle: activity.courseTitle || 'Course',
        eventType: activity.eventType || 'study_session',
        timestamp: activity.timestamp
      }));
      
      // Generate recommendations
      const recommendations = [];
      
      if (averageProgress < 70 && totalCourses > 0) {
        recommendations.push({
          priority: 'high',
          message: `You're at ${averageProgress}% average progress. Keep pushing to reach your goals!`
        });
      }
      
      if (completedLessons === 0 && totalCourses > 0) {
        recommendations.push({
          priority: 'high',
          message: 'Start your first lesson to begin tracking progress!'
        });
      }
      
      if (totalCourses === 0) {
        recommendations.push({
          priority: 'info',
          message: 'Browse courses and enroll to start learning!'
        });
      }
      
      const dashboardData = {
        summary: {
          totalCourses,
          completedCourses,
          completedLessons,
          totalStudyTime,
          averageProgress
        },
        courseProgress,
        timeSeriesData,
        recentActivity,
        recommendations
      };
      
      setDashboardData(dashboardData);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      await activityAPI.exportActivityData();
    } catch (err) {
      setError('Failed to export data');
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Container sx={{ mt: 4 }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  const { summary, courseProgress, timeSeriesData, recentActivity, recommendations } = dashboardData || {};

  // Safe defaults
  const safeSummary = summary || {
    totalCourses: 0,
    completedLessons: 0,
    totalStudyTime: 0,
    averageProgress: 0
  };
  const safeCourseProgress = courseProgress || [];
  const safeTimeSeriesData = timeSeriesData || [];
  const safeRecentActivity = recentActivity || [];
  const safeRecommendations = recommendations || [];

  // Prepare data for donut chart - only include courses with actual study time
  const courseDistribution = safeCourseProgress
    .filter(course => course.timeSpent > 0) // Only courses with time spent
    .map(course => ({
      name: course.courseTitle,
      value: course.timeSpent
    }));
  
  const hasStudyTimeData = courseDistribution.length > 0;

  console.log('📊 Dashboard - Donut Chart Data:');
  console.log('  All courses:', safeCourseProgress.map(c => `${c.courseTitle}: ${c.timeSpent} min`));
  console.log('  Courses with time > 0:', courseDistribution);
  console.log('  Chart will display:', hasStudyTimeData ? 'YES ✅' : 'NO ❌');

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
      <EnhancedNavbar />
      
      <Container maxWidth="lg" sx={{ py: 4 }}>
        {/* Header */}
        <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
          <Typography variant="h4" sx={{ fontWeight: 600, color: '#232536' }}>
            My Dashboard
          </Typography>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="outlined"
              startIcon={<Refresh />}
              onClick={loadDashboard}
              disabled={loading}
              sx={{
                borderColor: '#232536',
                color: '#232536',
                '&:hover': {
                  borderColor: '#232536',
                  backgroundColor: '#232536',
                  color: '#ffffff'
                }
              }}
            >
              Refresh
            </Button>
            <Button
              variant="contained"
              startIcon={<Download />}
              onClick={handleExport}
              sx={{
                backgroundColor: '#ffda1b',
                color: '#232536',
                fontWeight: 600,
                '&:hover': {
                  backgroundColor: '#232536',
                  color: '#ffffff'
                }
              }}
            >
              Export Data
            </Button>
          </Box>
        </Box>

        {/* Summary Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderLeft: '4px solid #ffda1b' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Total Courses
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 600, color: '#232536' }}>
                      {safeSummary.totalCourses}
                    </Typography>
                  </Box>
                  <School sx={{ fontSize: 40, color: '#ffda1b', opacity: 0.8 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderLeft: '4px solid #232536' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Completed Lessons
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 600, color: '#232536' }}>
                      {safeSummary.completedLessons}
                    </Typography>
                  </Box>
                  <CheckCircle sx={{ fontSize: 40, color: '#232536', opacity: 0.8 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderLeft: '4px solid #4b5563' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Study Time (min)
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 600, color: '#232536' }}>
                      {safeSummary.totalStudyTime}
                    </Typography>
                  </Box>
                  <Timer sx={{ fontSize: 40, color: '#4b5563', opacity: 0.8 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderLeft: '4px solid #9ca3af' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Avg Progress
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 600, color: '#232536' }}>
                      {safeSummary.averageProgress}%
                    </Typography>
                  </Box>
                  <TrendingUp sx={{ fontSize: 40, color: '#9ca3af', opacity: 0.8 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Charts Section */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {/* Time Series Chart */}
          <Grid item xs={12} lg={7}>
            <Paper sx={{ p: 3, borderRadius: 2 }}>
              <Typography variant="h6" sx={{ mb: 3, fontWeight: 600, color: '#232536' }}>
                Study Progress Timeline (Last 30 Days)
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={safeTimeSeriesData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="date" stroke="#4b5563" style={{ fontSize: '12px' }} />
                  <YAxis stroke="#4b5563" style={{ fontSize: '12px' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px'
                    }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="studyTime"
                    stroke="#ffda1b"
                    strokeWidth={2}
                    name="Study Time (min)"
                    dot={{ fill: '#ffda1b', r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="completedLessons"
                    stroke="#232536"
                    strokeWidth={2}
                    name="Lessons Completed"
                    dot={{ fill: '#232536', r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </Paper>
          </Grid>

          {/* Donut Chart */}
          <Grid item xs={12} lg={5}>
            <Paper sx={{ p: 3, borderRadius: 2 }}>
              <Typography variant="h6" sx={{ mb: 3, fontWeight: 600, color: '#232536' }}>
                Time Distribution by Course
              </Typography>
              {!hasStudyTimeData ? (
                <Box sx={{ 
                  display: 'flex', 
                  flexDirection: 'column',
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  height: 300 
                }}>
                  <Timer sx={{ fontSize: 80, color: '#e2e8f0', mb: 2 }} />
                  <Typography variant="body1" color="text.secondary" align="center">
                    No study time recorded yet
                  </Typography>
                  <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 1 }}>
                    Start studying to see your time distribution
                  </Typography>
                </Box>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={courseDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      fill="#8884d8"
                      paddingAngle={5}
                      dataKey="value"
                      label={(entry) => entry.name}
                    >
                      {courseDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#ffffff',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px'
                      }}
                      formatter={(value) => `${value} min`}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </Paper>
          </Grid>
        </Grid>

        {/* Course Progress & Recommendations */}
        <Grid container spacing={3}>
          {/* Course Progress */}
          <Grid item xs={12} md={7}>
            <Paper sx={{ p: 3, borderRadius: 2 }}>
              <Typography variant="h6" sx={{ mb: 3, fontWeight: 600, color: '#232536' }}>
                Course Progress
              </Typography>
              {safeCourseProgress.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 6 }}>
                  <School sx={{ fontSize: 60, color: '#e2e8f0', mb: 2 }} />
                  <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                    No courses enrolled yet. Start learning to see your progress!
                  </Typography>
                  <Button
                    variant="contained"
                    startIcon={<ShoppingCart />}
                    onClick={() => navigate('/courses')}
                    sx={{
                      backgroundColor: '#ffda1b',
                      color: '#232536',
                      fontWeight: 600,
                      '&:hover': {
                        backgroundColor: '#232536',
                        color: '#ffffff'
                      }
                    }}
                  >
                    Browse Courses
                  </Button>
                </Box>
              ) : (
                safeCourseProgress.map((course) => (
                <Box key={course.courseId} sx={{ mb: 3 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body1" sx={{ fontWeight: 500 }}>
                      {course.courseTitle}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {course.completedLessons}/{course.totalLessons} lessons
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={course.percentComplete}
                    sx={{
                      height: 8,
                      borderRadius: 4,
                      backgroundColor: '#e2e8f0',
                      '& .MuiLinearProgress-bar': {
                        backgroundColor: course.percentComplete === 100 ? '#10b981' : '#ffda1b',
                        borderRadius: 4
                      }
                    }}
                  />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                    <Typography variant="caption" color="text.secondary">
                      {course.percentComplete}% complete
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {course.timeSpent} min studied
                    </Typography>
                  </Box>
                </Box>
              ))
              )}
            </Paper>
          </Grid>

          {/* Recommendations & Recent Activity */}
          <Grid item xs={12} md={5}>
            {/* Recommendations */}
            {safeRecommendations.length > 0 ? (
              <Paper sx={{ p: 3, borderRadius: 2, mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Lightbulb sx={{ color: '#ffda1b', mr: 1 }} />
                  <Typography variant="h6" sx={{ fontWeight: 600, color: '#232536' }}>
                    Recommendations
                  </Typography>
                </Box>
                {safeRecommendations.map((rec, index) => (
                  <Alert
                    key={index}
                    severity={rec.priority === 'high' ? 'warning' : 'info'}
                    sx={{ mb: 2 }}
                    action={
                      rec.priority === 'info' ? (
                        <Button
                          color="inherit"
                          size="small"
                          onClick={() => navigate('/courses')}
                          sx={{ fontWeight: 600 }}
                        >
                          BROWSE
                        </Button>
                      ) : null
                    }
                  >
                    {rec.message}
                  </Alert>
                ))}
              </Paper>
            ) : safeCourseProgress.length === 0 ? (
              <Paper sx={{ p: 3, borderRadius: 2, mb: 3, backgroundColor: '#e3f2fd' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Lightbulb sx={{ color: '#ffda1b', mr: 1 }} />
                  <Typography variant="h6" sx={{ fontWeight: 600, color: '#232536' }}>
                    Get Started
                  </Typography>
                </Box>
                <Typography variant="body2" sx={{ mb: 2, color: '#232536' }}>
                  Explore our course catalog and enroll in courses to start your learning journey!
                </Typography>
                <Button
                  fullWidth
                  variant="contained"
                  startIcon={<ShoppingCart />}
                  onClick={() => navigate('/courses')}
                  sx={{
                    backgroundColor: '#ffda1b',
                    color: '#232536',
                    fontWeight: 600,
                    '&:hover': {
                      backgroundColor: '#232536',
                      color: '#ffffff'
                    }
                  }}
                >
                  Browse Courses
                </Button>
              </Paper>
            ) : null}

            {/* Recent Activity */}
            <Paper sx={{ p: 3, borderRadius: 2 }}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, color: '#232536' }}>
                Recent Activity
              </Typography>
              {safeRecentActivity.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Timer sx={{ fontSize: 60, color: '#e2e8f0', mb: 2 }} />
                  <Typography variant="body2" color="text.secondary">
                    No activity recorded yet
                  </Typography>
                </Box>
              ) : (
              <List>
                {safeRecentActivity.slice(0, 5).map((activity, index) => (
                  <React.Fragment key={index}>
                    <ListItem sx={{ px: 0 }}>
                      <ListItemText
                        primary={activity.lessonTitle}
                        secondary={
                          <>
                            <Typography component="span" variant="caption" display="block">
                              {activity.courseTitle}
                            </Typography>
                            <Chip
                              label={activity.eventType.replace('_', ' ')}
                              size="small"
                              sx={{
                                mt: 0.5,
                                backgroundColor: activity.eventType === 'lesson_completed' ? '#10b981' : '#ffda1b',
                                color: activity.eventType === 'lesson_completed' ? 'white' : '#232536',
                                fontSize: '0.7rem',
                                height: 20
                              }}
                            />
                            <Typography component="span" variant="caption" display="block" sx={{ mt: 0.5 }}>
                              {new Date(activity.timestamp).toLocaleString()}
                            </Typography>
                          </>
                        }
                      />
                    </ListItem>
                    {index < safeRecentActivity.slice(0, 5).length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
              )}
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default StudentDashboard;
