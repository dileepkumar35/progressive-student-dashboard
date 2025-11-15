import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  Alert,
  Chip,
  IconButton,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  List,
  ListItem,
  ListItemText,
  Divider
} from '@mui/material';
import { People, TrendingUp, CheckCircle, Schedule, Visibility, Refresh } from '@mui/icons-material';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { dashboardAPI } from '../utils/api';
import EnhancedNavbar from '../components/EnhancedNavbar';

const COLORS = ['#ffda1b', '#232536', '#4b5563', '#9ca3af'];

const MentorDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentTimeline, setStudentTimeline] = useState([]);
  const [timelineLoading, setTimelineLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const response = await dashboardAPI.getMentorDashboard();
      setDashboardData(response.data);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleViewStudent = async (student) => {
    setSelectedStudent(student);
    setDialogOpen(true);
    setTimelineLoading(true);
    
    try {
      const response = await dashboardAPI.getStudentTimeline(student.studentId);
      setStudentTimeline(response.data.timeline || []);
    } catch (err) {
      console.error('Failed to load student timeline:', err);
    } finally {
      setTimelineLoading(false);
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

  const { classMetrics, studentRoster, progressDistribution } = dashboardData || {};

  // Safe defaults
  const safeMetrics = classMetrics || {
    totalStudents: 0,
    activeStudents: 0,
    inactiveStudents: 0,
    avgCompletedLessons: 0,
    avgStudyTime: 0
  };
  const safeRoster = studentRoster || [];

  // Prepare data for pie chart
  const activityData = [
    { name: 'Active Students', value: safeMetrics.activeStudents || 0 },
    { name: 'Inactive Students', value: safeMetrics.inactiveStudents || 0 }
  ];

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
      <EnhancedNavbar />
      
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
          <Typography variant="h4" sx={{ fontWeight: 600, color: '#232536' }}>
            Mentor Dashboard
          </Typography>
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
        </Box>

        {/* Summary Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderLeft: '4px solid #ffda1b' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Total Students
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 600, color: '#232536' }}>
                      {safeMetrics.totalStudents}
                    </Typography>
                  </Box>
                  <People sx={{ fontSize: 40, color: '#ffda1b', opacity: 0.8 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderLeft: '4px solid #10b981' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Active Students
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 600, color: '#232536' }}>
                      {safeMetrics.activeStudents}
                    </Typography>
                  </Box>
                  <TrendingUp sx={{ fontSize: 40, color: '#10b981', opacity: 0.8 }} />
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
                      Avg Completed
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 600, color: '#232536' }}>
                      {safeMetrics.avgCompletedLessons}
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
                      Avg Study Time
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 600, color: '#232536' }}>
                      {safeMetrics.avgStudyTime}m
                    </Typography>
                  </Box>
                  <Schedule sx={{ fontSize: 40, color: '#4b5563', opacity: 0.8 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <Grid container spacing={3}>
          {/* Student Activity Chart */}
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 3, borderRadius: 2 }}>
              <Typography variant="h6" sx={{ mb: 3, fontWeight: 600, color: '#232536' }}>
                Student Activity Status
              </Typography>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={activityData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {activityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === 0 ? '#10b981' : '#ef4444'} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <Box sx={{ display: 'flex', justifyContent: 'center', gap: 3, mt: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Box sx={{ width: 16, height: 16, backgroundColor: '#10b981', borderRadius: '50%', mr: 1 }} />
                  <Typography variant="caption">Active ({safeMetrics.activeStudents})</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Box sx={{ width: 16, height: 16, backgroundColor: '#ef4444', borderRadius: '50%', mr: 1 }} />
                  <Typography variant="caption">Inactive ({safeMetrics.inactiveStudents})</Typography>
                </Box>
              </Box>
            </Paper>
          </Grid>

          {/* Student Roster */}
          <Grid item xs={12} md={8}>
            <Paper sx={{ p: 3, borderRadius: 2 }}>
              <Typography variant="h6" sx={{ mb: 3, fontWeight: 600, color: '#232536' }}>
                Student Roster
              </Typography>
              {safeRoster.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 6 }}>
                  <People sx={{ fontSize: 80, color: '#e2e8f0', mb: 2 }} />
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    No Students Yet
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Students will appear here once they enroll in courses
                  </Typography>
                </Box>
              ) : (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow sx={{ backgroundColor: '#f9fafb' }}>
                      <TableCell sx={{ fontWeight: 600 }}>Name</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Completed</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Study Time</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {safeRoster.map((student) => (
                      <TableRow key={student.studentId} hover>
                        <TableCell>
                          <Box>
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                              {student.studentName}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {student.studentEmail}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>{student.completedLessons} lessons</TableCell>
                        <TableCell>{student.totalStudyTime} min</TableCell>
                        <TableCell>
                          <Chip
                            label={student.isActive ? 'Active' : 'Inactive'}
                            size="small"
                            sx={{
                              backgroundColor: student.isActive ? '#10b981' : '#ef4444',
                              color: 'white',
                              fontWeight: 500
                            }}
                          />
                        </TableCell>
                        <TableCell>
                          <IconButton
                            size="small"
                            onClick={() => handleViewStudent(student)}
                            sx={{
                              color: '#232536',
                              '&:hover': { backgroundColor: '#ffda1b' }
                            }}
                          >
                            <Visibility />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              )}
            </Paper>
          </Grid>
        </Grid>
      </Container>

      {/* Student Timeline Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            {selectedStudent?.studentName} - Activity Timeline
          </Typography>
        </DialogTitle>
        <DialogContent>
          {timelineLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress />
            </Box>
          ) : studentTimeline.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 6 }}>
              <Schedule sx={{ fontSize: 80, color: '#e2e8f0', mb: 2 }} />
              <Typography variant="h6" color="text.secondary" gutterBottom>
                No Activity Yet
              </Typography>
              <Typography variant="body2" color="text.secondary">
                This student hasn't recorded any learning activity
              </Typography>
            </Box>
          ) : (
            <List>
              {studentTimeline.map((activity, index) => (
                <React.Fragment key={index}>
                  <ListItem>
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
                  {index < studentTimeline.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default MentorDashboard;
