import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Grid,
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  Chip,
  TextField,
  InputAdornment,
  CircularProgress,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Paper,
  Divider
} from '@mui/material';
import {
  Search,
  School,
  AccessTime,
  TrendingUp,
  FilterList,
  BookmarkBorder,
  Bookmark
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { courseAPI, enrollmentAPI } from '../utils/api';
import EnhancedNavbar from '../components/EnhancedNavbar';

const CourseCatalog = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [enrollmentMap, setEnrollmentMap] = useState({}); // Maps courseId -> enrollmentId
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [enrolling, setEnrolling] = useState({});

  useEffect(() => {
    loadCourses();
    loadEnrollments();
  }, []);

  const loadCourses = async () => {
    try {
      setLoading(true);
      const response = await courseAPI.getAllCourses();
      setCourses(response.data.courses || []);
    } catch (err) {
      setError('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  const loadEnrollments = async () => {
    try {
      const response = await enrollmentAPI.getMyEnrollments();
      const map = {};
      response.data.enrollments.forEach(enrollment => {
        // Map course ID to enrollment ID
        map[enrollment.course._id] = enrollment._id;
      });
      setEnrollmentMap(map);
    } catch (err) {
      console.error('Failed to load enrollments:', err);
    }
  };

  const handleEnroll = async (courseId) => {
    try {
      setEnrolling(prev => ({ ...prev, [courseId]: true }));
      const response = await enrollmentAPI.enrollInCourse(courseId);
      const enrollmentId = response.data.enrollment._id;
      
      // Update enrollment map
      setEnrollmentMap(prev => ({ ...prev, [courseId]: enrollmentId }));
      
      // Navigate to course detail page
      setTimeout(() => navigate(`/my-courses/${enrollmentId}`), 500);
    } catch (err) {
      alert(err.message || 'Failed to enroll in course');
    } finally {
      setEnrolling(prev => ({ ...prev, [courseId]: false }));
    }
  };

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          course.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDifficulty = difficultyFilter === 'all' || course.difficulty === difficultyFilter;
    return matchesSearch && matchesDifficulty;
  });

  // Capitalize first letter helper for display labels
  const capitalize = (str) => {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'beginner': return 'success';
      case 'intermediate': return 'warning';
      case 'advanced': return 'error';
      default: return 'default';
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

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
      <EnhancedNavbar />
      
      <Container maxWidth="lg" sx={{ py: 4 }}>
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 600, color: '#232536', mb: 1 }}>
            Course Catalog
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Explore and enroll in courses to enhance your skills
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        {/* Filters */}
        <Paper sx={{ p: 3, mb: 4, borderRadius: 2 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                placeholder="Search courses..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Difficulty</InputLabel>
                <Select
                  value={difficultyFilter}
                  onChange={(e) => setDifficultyFilter(e.target.value)}
                  label="Difficulty"
                >
                  <MenuItem value="all">All Levels</MenuItem>
                  <MenuItem value="beginner">Beginner</MenuItem>
                  <MenuItem value="intermediate">Intermediate</MenuItem>
                  <MenuItem value="advanced">Advanced</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={3}>
              <Typography variant="body2" color="text.secondary">
                {filteredCourses.length} courses found
              </Typography>
            </Grid>
          </Grid>
        </Paper>

        {/* Course Grid */}
        <Grid container spacing={3}>
          {filteredCourses.map((course) => {
            const isEnrolled = !!enrollmentMap[course._id];
            const isEnrolling = enrolling[course._id];

            return (
              <Grid item xs={12} sm={6} md={4} key={course._id}>
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    borderRadius: 2,
                    transition: 'transform 0.2s, box-shadow 0.2s',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                    },
                  }}
                >
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                      <Chip
                        label={capitalize(course.difficulty)}
                        color={getDifficultyColor(course.difficulty)}
                        size="small"
                      />
                      {isEnrolled && (
                        <Chip
                          label="Enrolled"
                          color="success"
                          size="small"
                          icon={<Bookmark />}
                        />
                      )}
                    </Box>

                    <Typography variant="h6" sx={{ fontWeight: 600, mb: 1, color: '#232536' }}>
                      {course.title}
                    </Typography>

                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{
                        mb: 2,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        display: '-webkit-box',
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: 'vertical',
                      }}
                    >
                      {course.description}
                    </Typography>

                    <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <School sx={{ fontSize: 18, color: '#666' }} />
                        <Typography variant="caption">
                          {course.lessonCount || 0} lessons
                        </Typography>
                      </Box>
                      {course.estimatedDuration > 0 && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <AccessTime sx={{ fontSize: 18, color: '#666' }} />
                          <Typography variant="caption">
                            {course.estimatedDuration}h
                          </Typography>
                        </Box>
                      )}
                    </Box>

                    {course.topics && course.topics.length > 0 && (
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {course.topics.slice(0, 3).map((topic, index) => (
                          <Chip
                            key={index}
                            label={topic}
                            size="small"
                            variant="outlined"
                            sx={{ fontSize: '0.7rem' }}
                          />
                        ))}
                      </Box>
                    )}
                  </CardContent>

                  <Divider />

                  <CardActions sx={{ p: 2 }}>
                    <Button
                      fullWidth
                      variant={isEnrolled ? 'outlined' : 'contained'}
                      onClick={() =>
                        isEnrolled
                          ? navigate(`/my-courses/${enrollmentMap[course._id]}`)
                          : handleEnroll(course._id)
                      }
                      disabled={isEnrolling}
                      sx={{
                        backgroundColor: isEnrolled ? 'transparent' : '#ffda1b',
                        color: isEnrolled ? '#232536' : '#232536',
                        fontWeight: 600,
                        '&:hover': {
                          backgroundColor: isEnrolled ? 'transparent' : '#232536',
                          color: isEnrolled ? '#232536' : '#fff',
                        },
                      }}
                    >
                      {isEnrolling ? (
                        <CircularProgress size={24} />
                      ) : isEnrolled ? (
                        'Continue Learning'
                      ) : (
                        'Enroll Now'
                      )}
                    </Button>
                  </CardActions>
                </Card>
              </Grid>
            );
          })}
        </Grid>

        {filteredCourses.length === 0 && !loading && (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <School sx={{ fontSize: 80, color: '#e2e8f0', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No courses found
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Try adjusting your search or filters
            </Typography>
          </Box>
        )}
      </Container>
    </Box>
  );
};

export default CourseCatalog;
