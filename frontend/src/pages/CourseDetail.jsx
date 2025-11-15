import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Grid,
  Paper,
  Typography,
  Button,
  Chip,
  LinearProgress,
  CircularProgress,
  Alert,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  ListItemIcon,
  Divider,
  Card,
  CardContent,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Rating,
  TextField,
  Breadcrumbs,
  Link as MuiLink
} from '@mui/material';
import {
  CheckCircle,
  RadioButtonUnchecked,
  ArrowBack,
  School,
  AccessTime,
  PlayCircleOutline,
  Lock,
  Star,
  EmojiEvents,
  NavigateNext
} from '@mui/icons-material';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { enrollmentAPI } from '../utils/api';
import EnhancedNavbar from '../components/EnhancedNavbar';
import StudyTimer from '../components/StudyTimer';

const CourseDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [enrollment, setEnrollment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [completingLesson, setCompletingLesson] = useState(null);
  const [reviewDialog, setReviewDialog] = useState(false);
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');

  useEffect(() => {
    if (id) {
      loadEnrollmentDetails();
    }
  }, [id]);

  const loadEnrollmentDetails = async () => {
    try {
      if (!id) {
        setError('No course ID provided');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError('');
      
      const response = await enrollmentAPI.getEnrollmentById(id);
      
      if (response.data?.enrollment) {
        setEnrollment(response.data.enrollment);
        setRating(response.data.enrollment.rating || 0);
        setReview(response.data.enrollment.review || '');
      } else {
        setError('Course details not found');
      }
    } catch (err) {
      console.error('Error loading enrollment details:', err);
      setError(err.message || 'Failed to load course details');
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteLesson = async (lessonId) => {
    try {
      setCompletingLesson(lessonId);
      const response = await enrollmentAPI.completeLesson(id, lessonId);
      
      // Update only the enrollment state without full reload
      // This prevents timer from resetting
      if (response.data?.enrollment) {
        setEnrollment(prevEnrollment => ({
          ...prevEnrollment,
          completedLessons: response.data.enrollment.completedLessons,
          progress: response.data.enrollment.progress
        }));
      }
    } catch (err) {
      alert('Failed to mark lesson as complete');
    } finally {
      setCompletingLesson(null);
    }
  };

  const handleSubmitReview = async () => {
    try {
      await enrollmentAPI.submitReview(id, rating, review);
      setReviewDialog(false);
      await loadEnrollmentDetails();
    } catch (err) {
      alert('Failed to submit review');
    }
  };

  const handleTimeTracked = async (timeSpentMinutes, lessonId) => {
    try {
      console.log('Tracking time:', { timeSpentMinutes, lessonId, enrollmentId: id });
      
      const response = await enrollmentAPI.trackStudyTime(id, {
        timeSpentMinutes,
        lessonId
      });
      
      console.log('Time tracking response:', response);
      
      // Update enrollment state with new time spent (don't reload)
      if (response.data) {
        setEnrollment(prevEnrollment => ({
          ...prevEnrollment,
          totalTimeSpent: response.data.totalTimeSpent
        }));
      }
    } catch (err) {
      console.error('Failed to track time - Full error:', err);
      console.error('Error response:', err.response?.data);
      throw new Error(err.response?.data?.message || err.message || 'Failed to save study time');
    }
  };

  const isLessonCompleted = (lessonId) => {
    return enrollment?.completedLessons?.some(
      (completed) => completed._id === lessonId || completed === lessonId
    );
  };

  const isLessonLocked = (index) => {
    // First lesson is always unlocked
    if (index === 0) return false;
    
    // Check if previous lesson is completed
    const previousLesson = enrollment?.allLessons[index - 1];
    return !isLessonCompleted(previousLesson?._id);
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

  if (error || !enrollment) {
    return (
      <Box>
        <EnhancedNavbar />
        <Container maxWidth="lg" sx={{ py: 4 }}>
          <Alert severity="error">{error || 'Enrollment not found'}</Alert>
          <Button
            startIcon={<ArrowBack />}
            onClick={() => navigate('/my-courses')}
            sx={{ mt: 2 }}
          >
            Back to My Courses
          </Button>
        </Container>
      </Box>
    );
  }

  const course = enrollment.course;
  const allLessons = enrollment.allLessons || [];
  const completedCount = enrollment.completedLessons?.length || 0;
  const totalLessons = allLessons.length;

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
      <EnhancedNavbar />
      
      <Container maxWidth="lg" sx={{ py: 4 }}>
        {/* Breadcrumbs */}
        <Breadcrumbs separator={<NavigateNext fontSize="small" />} sx={{ mb: 3 }}>
          <MuiLink component={Link} to="/my-courses" underline="hover" color="inherit">
            My Courses
          </MuiLink>
          <Typography color="text.primary">{course.title}</Typography>
        </Breadcrumbs>

        <Grid container spacing={3}>
          {/* Main Content */}
          <Grid item xs={12} md={8}>
            {/* Course Header */}
            <Paper sx={{ p: 3, mb: 3, borderRadius: 2 }}>
              <Button
                startIcon={<ArrowBack />}
                onClick={() => navigate('/my-courses')}
                sx={{ mb: 2 }}
              >
                Back to My Courses
              </Button>

              <Typography variant="h4" sx={{ fontWeight: 600, color: '#232536', mb: 2 }}>
                {course.title}
              </Typography>

              <Box sx={{ display: 'flex', gap: 1, mb: 3, flexWrap: 'wrap' }}>
                <Chip label={course.difficulty} color="primary" />
                <Chip label={enrollment.status} color={enrollment.status === 'completed' ? 'success' : 'default'} />
                {enrollment.certificateIssued && (
                  <Chip icon={<EmojiEvents />} label="Certificate Earned" color="success" />
                )}
              </Box>

              <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                {course.description}
              </Typography>

              {/* Progress Bar */}
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    Course Progress
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {enrollment.progress}%
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={enrollment.progress}
                  color={enrollment.progress === 100 ? 'success' : 'primary'}
                  sx={{
                    height: 10,
                    borderRadius: 5,
                    backgroundColor: '#e2e8f0',
                  }}
                />
                <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                  {completedCount} of {totalLessons} lessons completed
                </Typography>
              </Box>
            </Paper>

            {/* Lessons List */}
            <Paper sx={{ borderRadius: 2 }}>
              <Box sx={{ p: 3, borderBottom: '1px solid #e2e8f0' }}>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Course Curriculum
                </Typography>
              </Box>

              <List>
                {allLessons.map((lesson, index) => {
                  const isCompleted = isLessonCompleted(lesson._id);
                  const isLocked = isLessonLocked(index);
                  const isProcessing = completingLesson === lesson._id;

                  return (
                    <React.Fragment key={lesson._id}>
                      <ListItem disablePadding>
                        <ListItemButton
                          disabled={isLocked || isProcessing}
                          onClick={() => !isCompleted && handleCompleteLesson(lesson._id)}
                          sx={{
                            py: 2,
                            '&:hover': {
                              backgroundColor: 'rgba(35, 37, 54, 0.04)',
                            },
                          }}
                        >
                          <ListItemIcon>
                            {isProcessing ? (
                              <CircularProgress size={24} />
                            ) : isLocked ? (
                              <Lock sx={{ color: '#9ca3af' }} />
                            ) : isCompleted ? (
                              <CheckCircle sx={{ color: '#10b981' }} />
                            ) : (
                              <RadioButtonUnchecked sx={{ color: '#9ca3af' }} />
                            )}
                          </ListItemIcon>

                          <ListItemText
                            primary={
                              <Typography
                                variant="body1"
                                sx={{
                                  fontWeight: isCompleted ? 600 : 500,
                                  color: isLocked ? '#9ca3af' : '#232536',
                                  textDecoration: isCompleted ? 'line-through' : 'none',
                                }}
                              >
                                Lesson {index + 1}: {lesson.title}
                              </Typography>
                            }
                            secondary={
                              <Box sx={{ mt: 0.5 }}>
                                {lesson.description && (
                                  <Typography variant="caption" color="text.secondary" display="block">
                                    {lesson.description}
                                  </Typography>
                                )}
                                {lesson.duration && (
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
                                    <AccessTime sx={{ fontSize: 14 }} />
                                    <Typography variant="caption">
                                      {lesson.duration} min
                                    </Typography>
                                  </Box>
                                )}
                              </Box>
                            }
                          />

                          {!isCompleted && !isLocked && (
                            <Button
                              size="small"
                              variant="outlined"
                              disabled={isProcessing}
                              sx={{ ml: 2 }}
                            >
                              Mark Complete
                            </Button>
                          )}
                        </ListItemButton>
                      </ListItem>
                      {index < allLessons.length - 1 && <Divider />}
                    </React.Fragment>
                  );
                })}
              </List>
            </Paper>
          </Grid>

          {/* Sidebar */}
          <Grid item xs={12} md={4}>
            {/* Study Timer */}
            <Box sx={{ mb: 3 }}>
              <StudyTimer
                enrollmentId={id}
                courseName={course.title}
                onTimeTracked={handleTimeTracked}
              />
            </Box>

            {/* Stats Card */}
            <Card sx={{ mb: 3, borderRadius: 2 }}>
              <CardContent>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                  Course Stats
                </Typography>

                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Total Lessons
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 600 }}>
                    {totalLessons}
                  </Typography>
                </Box>

                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Completed
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 600, color: '#10b981' }}>
                    {completedCount}
                  </Typography>
                </Box>

                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Remaining
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 600, color: '#ff9800' }}>
                    {totalLessons - completedCount}
                  </Typography>
                </Box>

                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Time Studied
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 600, color: '#10b981' }}>
                    {enrollment.totalTimeSpent || 0} min
                  </Typography>
                </Box>

                {course.estimatedDuration && (
                  <Box>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Total Duration
                    </Typography>
                    <Typography variant="h5" sx={{ fontWeight: 600 }}>
                      {course.estimatedDuration}h
                    </Typography>
                  </Box>
                )}
              </CardContent>
            </Card>

            {/* Review Card (for completed courses) */}
            {enrollment.status === 'completed' && (
              <Card sx={{ borderRadius: 2 }}>
                <CardContent>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                    Course Review
                  </Typography>

                  {enrollment.rating ? (
                    <Box>
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          Your Rating
                        </Typography>
                        <Rating value={enrollment.rating} readOnly size="large" />
                      </Box>
                      {enrollment.review && (
                        <Box>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            Your Review
                          </Typography>
                          <Typography variant="body2">{enrollment.review}</Typography>
                        </Box>
                      )}
                      <Button
                        variant="outlined"
                        size="small"
                        onClick={() => setReviewDialog(true)}
                        sx={{ mt: 2 }}
                      >
                        Edit Review
                      </Button>
                    </Box>
                  ) : (
                    <Box>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        Share your experience with this course
                      </Typography>
                      <Button
                        variant="contained"
                        fullWidth
                        startIcon={<Star />}
                        onClick={() => setReviewDialog(true)}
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
                        Rate Course
                      </Button>
                    </Box>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Topics */}
            {course.topics && course.topics.length > 0 && (
              <Card sx={{ mt: 3, borderRadius: 2 }}>
                <CardContent>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                    Topics Covered
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {course.topics.map((topic, index) => (
                      <Chip key={index} label={topic} size="small" />
                    ))}
                  </Box>
                </CardContent>
              </Card>
            )}
          </Grid>
        </Grid>
      </Container>

      {/* Review Dialog */}
      <Dialog open={reviewDialog} onClose={() => setReviewDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Rate This Course</DialogTitle>
        <DialogContent>
          <Box sx={{ py: 2 }}>
            <Typography variant="body2" gutterBottom>
              Your Rating
            </Typography>
            <Rating
              value={rating}
              onChange={(e, newValue) => setRating(newValue)}
              size="large"
              sx={{ mb: 3 }}
            />

            <TextField
              fullWidth
              multiline
              rows={4}
              label="Your Review (Optional)"
              value={review}
              onChange={(e) => setReview(e.target.value)}
              placeholder="Share your thoughts about this course..."
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReviewDialog(false)}>Cancel</Button>
          <Button
            onClick={handleSubmitReview}
            variant="contained"
            disabled={rating === 0}
            sx={{
              backgroundColor: '#ffda1b',
              color: '#232536',
              '&:hover': {
                backgroundColor: '#232536',
                color: '#fff',
              },
            }}
          >
            Submit Review
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CourseDetail;
