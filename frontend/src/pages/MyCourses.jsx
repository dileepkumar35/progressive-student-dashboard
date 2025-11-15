import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  LinearProgress,
  CircularProgress,
  Alert,
  Tabs,
  Tab,
  Paper,
  Divider,
  IconButton,
  Menu,
  MenuItem
} from '@mui/material';
import {
  PlayCircleOutline,
  CheckCircle,
  Pause,
  MoreVert,
  AccessTime,
  TrendingUp,
  EmojiEvents,
  Star,
  StarBorder
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { enrollmentAPI } from '../utils/api';
import EnhancedNavbar from '../components/EnhancedNavbar';

const MyCourses = () => {
  const navigate = useNavigate();
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tabValue, setTabValue] = useState(0);
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [selectedEnrollment, setSelectedEnrollment] = useState(null);

  useEffect(() => {
    loadEnrollments();
  }, [tabValue]);

  const loadEnrollments = async () => {
    try {
      setLoading(true);
      const statusMap = ['active', 'completed', 'dropped'];
      const status = tabValue < 3 ? statusMap[tabValue] : undefined;
      
      const response = await enrollmentAPI.getMyEnrollments(status);
      setEnrollments(response.data.enrollments || []);
    } catch (err) {
      setError('Failed to load enrollments');
    } finally {
      setLoading(false);
    }
  };

  const handleMenuOpen = (event, enrollment) => {
    setMenuAnchor(event.currentTarget);
    setSelectedEnrollment(enrollment);
  };

  const handleMenuClose = () => {
    setMenuAnchor(null);
    setSelectedEnrollment(null);
  };

  const handleStatusChange = async (status) => {
    try {
      if (selectedEnrollment) {
        await enrollmentAPI.updateStatus(selectedEnrollment._id, status);
        loadEnrollments();
      }
    } catch (err) {
      alert('Failed to update status');
    }
    handleMenuClose();
  };

  const handleContinueCourse = (enrollmentId) => {
    navigate(`/my-courses/${enrollmentId}`);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'primary';
      case 'completed': return 'success';
      case 'paused': return 'warning';
      case 'dropped': return 'error';
      default: return 'default';
    }
  };

  const getProgressColor = (progress) => {
    if (progress < 30) return 'error';
    if (progress < 70) return 'warning';
    return 'success';
  };

  const capitalize = (str) => {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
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

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
      <EnhancedNavbar />
      
      <Container maxWidth="lg" sx={{ py: 4 }}>
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 600, color: '#232536', mb: 1 }}>
            My Courses
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Track your learning progress and continue where you left off
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        {/* Status Tabs */}
        <Paper sx={{ mb: 4, borderRadius: 2 }}>
          <Tabs
            value={tabValue}
            onChange={(e, newValue) => setTabValue(newValue)}
            variant="fullWidth"
            sx={{
              '& .MuiTab-root': {
                textTransform: 'none',
                fontWeight: 500,
              },
              '& .MuiTab-root.Mui-selected': {
                color: '#232536',
              },
              '& .MuiTabs-indicator': {
                backgroundColor: '#ffda1b',
              },
            }}
          >
            <Tab label="In Progress" />
            <Tab label="Completed" />
            <Tab label="Dropped" />
            <Tab label="All" />
          </Tabs>
        </Paper>

        {/* Course Grid */}
        <Grid container spacing={3}>
          {enrollments.map((enrollment) => (
            <Grid item xs={12} md={6} key={enrollment._id}>
              <Card
                sx={{
                  borderRadius: 2,
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                  },
                }}
              >
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="h6" sx={{ fontWeight: 600, color: '#232536', mb: 0.5 }}>
                        {enrollment.course.title}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                        <Chip
                          label={capitalize(enrollment.status)}
                          color={getStatusColor(enrollment.status)}
                          size="small"
                        />
                        <Chip
                          label={capitalize(enrollment.course.difficulty)}
                          variant="outlined"
                          size="small"
                        />
                      </Box>
                    </Box>
                    <IconButton
                      size="small"
                      onClick={(e) => handleMenuOpen(e, enrollment)}
                    >
                      <MoreVert />
                    </IconButton>
                  </Box>

                  {/* Progress Section */}
                  <Box sx={{ mb: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" color="text.secondary">
                        Progress
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {enrollment.progress}%
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={enrollment.progress}
                      color={getProgressColor(enrollment.progress)}
                      sx={{
                        height: 8,
                        borderRadius: 4,
                        backgroundColor: '#e2e8f0',
                      }}
                    />
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                      <Typography variant="caption" color="text.secondary">
                        {enrollment.completedLessons?.length || 0} / {enrollment.totalLessons || 0} lessons
                      </Typography>
                      {enrollment.status === 'completed' && enrollment.completedAt && (
                        <Typography variant="caption" color="success.main">
                          Completed on {new Date(enrollment.completedAt).toLocaleDateString()}
                        </Typography>
                      )}
                    </Box>
                  </Box>

                  {/* Stats Row */}
                  <Box sx={{ display: 'flex', gap: 3, mb: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <AccessTime sx={{ fontSize: 18, color: '#666' }} />
                      <Typography variant="caption" color="text.secondary">
                        Last accessed: {new Date(enrollment.lastAccessedAt).toLocaleDateString()}
                      </Typography>
                    </Box>
                  </Box>

                  {/* Rating Section (for completed courses) */}
                  {enrollment.status === 'completed' && (
                    <Box sx={{ mb: 2 }}>
                      <Divider sx={{ mb: 2 }} />
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="caption" color="text.secondary">
                          Your rating:
                        </Typography>
                        {enrollment.rating ? (
                          <Box sx={{ display: 'flex' }}>
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                sx={{
                                  fontSize: 18,
                                  color: star <= enrollment.rating ? '#ffda1b' : '#e0e0e0',
                                }}
                              />
                            ))}
                          </Box>
                        ) : (
                          <Typography variant="caption" color="primary" sx={{ cursor: 'pointer' }}>
                            Rate this course
                          </Typography>
                        )}
                      </Box>
                      {enrollment.certificateIssued && (
                        <Chip
                          icon={<EmojiEvents />}
                          label="Certificate Earned"
                          color="success"
                          size="small"
                          sx={{ mt: 1 }}
                        />
                      )}
                    </Box>
                  )}

                  {/* Action Button */}
                  <Button
                    fullWidth
                    variant="contained"
                    startIcon={
                      enrollment.status === 'completed' ? <CheckCircle /> : <PlayCircleOutline />
                    }
                    onClick={() => handleContinueCourse(enrollment._id)}
                    sx={{
                      backgroundColor: enrollment.status === 'completed' ? '#10b981' : '#ffda1b',
                      color: '#232536',
                      fontWeight: 600,
                      '&:hover': {
                        backgroundColor: '#232536',
                        color: '#fff',
                      },
                    }}
                  >
                    {enrollment.status === 'completed' ? 'Review Course' : 'Continue Learning'}
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Empty State */}
        {enrollments.length === 0 && !loading && (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <PlayCircleOutline sx={{ fontSize: 80, color: '#e2e8f0', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No courses found
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              {tabValue === 0 && "You haven't enrolled in any courses yet"}
              {tabValue === 1 && "You haven't completed any courses yet"}
              {tabValue === 2 && "You don't have any dropped courses"}
              {tabValue === 3 && "You haven't enrolled in any courses yet"}
            </Typography>
            <Button
              variant="contained"
              onClick={() => navigate('/courses')}
              sx={{
                backgroundColor: '#ffda1b',
                color: '#232536',
                fontWeight: 600,
                '&:hover': {
                  backgroundColor: '#232536',
                  color: '#fff',
                },
              }}
            >
              Browse Courses
            </Button>
          </Box>
        )}
      </Container>

      {/* Context Menu */}
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={handleMenuClose}
      >
        {selectedEnrollment?.status === 'dropped' ? (
          <MenuItem onClick={() => handleStatusChange('active')} sx={{ color: 'success.main' }}>
            <PlayCircleOutline sx={{ mr: 1, fontSize: 20 }} /> Re-enroll
          </MenuItem>
        ) : (
          <MenuItem onClick={() => handleStatusChange('dropped')} sx={{ color: 'error.main' }}>
            Drop Course
          </MenuItem>
        )}
      </Menu>
    </Box>
  );
};

export default MyCourses;
