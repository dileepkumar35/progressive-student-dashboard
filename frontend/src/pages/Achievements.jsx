import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Grid,
  Paper,
  Typography,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tabs,
  Tab,
  LinearProgress
} from '@mui/material';
import {
  EmojiEvents,
  Star,
  Download,
  CheckCircle,
  Lock,
  WorkspacePremium,
  Celebration,
  Timeline
} from '@mui/icons-material';
import { enrollmentAPI } from '../utils/api';
import EnhancedNavbar from '../components/EnhancedNavbar';

const Achievements = () => {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tabValue, setTabValue] = useState(0);
  const [selectedCertificate, setSelectedCertificate] = useState(null);

  // Mock badges data (in production, fetch from API)
  const allBadges = [
    {
      id: 1,
      name: 'First Steps',
      description: 'Complete your first lesson',
      icon: '🎯',
      requirement: 1,
      type: 'lessons',
      unlocked: true,
      unlockedAt: new Date('2024-01-15')
    },
    {
      id: 2,
      name: 'Learning Streak',
      description: 'Study for 7 consecutive days',
      icon: '🔥',
      requirement: 7,
      type: 'streak',
      unlocked: false,
      progress: 3
    },
    {
      id: 3,
      name: 'Course Completionist',
      description: 'Complete your first course',
      icon: '🏆',
      requirement: 1,
      type: 'courses',
      unlocked: true,
      unlockedAt: new Date('2024-01-20')
    },
    {
      id: 4,
      name: 'Knowledge Seeker',
      description: 'Complete 5 courses',
      icon: '📚',
      requirement: 5,
      type: 'courses',
      unlocked: false,
      progress: 1
    },
    {
      id: 5,
      name: 'Perfect Score',
      description: 'Score 100% on an assessment',
      icon: '⭐',
      requirement: 1,
      type: 'assessments',
      unlocked: false,
      progress: 0
    },
    {
      id: 6,
      name: 'Master Learner',
      description: 'Complete 50 lessons',
      icon: '🎓',
      requirement: 50,
      type: 'lessons',
      unlocked: false,
      progress: 12
    },
    {
      id: 7,
      name: 'Early Bird',
      description: 'Complete a lesson before 8 AM',
      icon: '🌅',
      requirement: 1,
      type: 'special',
      unlocked: true,
      unlockedAt: new Date('2024-01-18')
    },
    {
      id: 8,
      name: 'Night Owl',
      description: 'Complete a lesson after 10 PM',
      icon: '🦉',
      requirement: 1,
      type: 'special',
      unlocked: false,
      progress: 0
    }
  ];

  useEffect(() => {
    loadAchievements();
  }, []);

  const loadAchievements = async () => {
    try {
      setLoading(true);
      const response = await enrollmentAPI.getMyEnrollments();
      setEnrollments(response.data.enrollments || []);
    } catch (err) {
      setError('Failed to load achievements');
    } finally {
      setLoading(false);
    }
  };

  const completedCourses = enrollments.filter(e => e.status === 'completed');
  const certificatesEarned = completedCourses.filter(e => e.certificateIssued);

  const handleDownloadCertificate = (enrollment) => {
    setSelectedCertificate(enrollment);
  };

  const handleCloseCertificate = () => {
    setSelectedCertificate(null);
  };

  const handlePrintCertificate = () => {
    window.print();
  };

  const unlockedBadges = allBadges.filter(b => b.unlocked);
  const lockedBadges = allBadges.filter(b => !b.unlocked);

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
            Achievements
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Your badges, certificates, and milestones
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        {/* Stats Overview */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 2, height: '100%', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
              <CardContent>
                <EmojiEvents sx={{ fontSize: 40, color: '#fff', mb: 1 }} />
                <Typography variant="h4" sx={{ fontWeight: 600, color: '#fff' }}>
                  {unlockedBadges.length}
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.9)' }}>
                  Badges Earned
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 2, height: '100%', background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
              <CardContent>
                <WorkspacePremium sx={{ fontSize: 40, color: '#fff', mb: 1 }} />
                <Typography variant="h4" sx={{ fontWeight: 600, color: '#fff' }}>
                  {certificatesEarned.length}
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.9)' }}>
                  Certificates
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 2, height: '100%', background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }}>
              <CardContent>
                <CheckCircle sx={{ fontSize: 40, color: '#fff', mb: 1 }} />
                <Typography variant="h4" sx={{ fontWeight: 600, color: '#fff' }}>
                  {completedCourses.length}
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.9)' }}>
                  Courses Completed
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 2, height: '100%', background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)' }}>
              <CardContent>
                <Timeline sx={{ fontSize: 40, color: '#fff', mb: 1 }} />
                <Typography variant="h4" sx={{ fontWeight: 600, color: '#fff' }}>
                  {Math.round((unlockedBadges.length / allBadges.length) * 100)}%
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.9)' }}>
                  Completion
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Tabs */}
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
            <Tab label="Badges" />
            <Tab label="Certificates" />
          </Tabs>
        </Paper>

        {/* Badges Tab */}
        {tabValue === 0 && (
          <Box>
            {/* Unlocked Badges */}
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
              Earned Badges ({unlockedBadges.length})
            </Typography>
            <Grid container spacing={3} sx={{ mb: 4 }}>
              {unlockedBadges.map((badge) => (
                <Grid item xs={12} sm={6} md={4} lg={3} key={badge.id}>
                  <Card
                    sx={{
                      borderRadius: 2,
                      position: 'relative',
                      overflow: 'visible',
                      transition: 'transform 0.2s',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                      },
                    }}
                  >
                    <Box
                      sx={{
                        position: 'absolute',
                        top: -20,
                        right: 10,
                      }}
                    >
                      <Celebration sx={{ fontSize: 30, color: '#ffda1b' }} />
                    </Box>
                    <CardContent sx={{ textAlign: 'center', pt: 3 }}>
                      <Typography variant="h1" sx={{ fontSize: 60, mb: 1 }}>
                        {badge.icon}
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                        {badge.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        {badge.description}
                      </Typography>
                      <Chip
                        label={`Unlocked ${new Date(badge.unlockedAt).toLocaleDateString()}`}
                        color="success"
                        size="small"
                      />
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>

            {/* Locked Badges */}
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, mt: 4 }}>
              Locked Badges ({lockedBadges.length})
            </Typography>
            <Grid container spacing={3}>
              {lockedBadges.map((badge) => (
                <Grid item xs={12} sm={6} md={4} lg={3} key={badge.id}>
                  <Card
                    sx={{
                      borderRadius: 2,
                      opacity: 0.7,
                      filter: 'grayscale(50%)',
                    }}
                  >
                    <CardContent sx={{ textAlign: 'center' }}>
                      <Box sx={{ position: 'relative', display: 'inline-block' }}>
                        <Typography variant="h1" sx={{ fontSize: 60, mb: 1, filter: 'blur(2px)' }}>
                          {badge.icon}
                        </Typography>
                        <Lock
                          sx={{
                            position: 'absolute',
                            top: '50%',
                            left: '50%',
                            transform: 'translate(-50%, -50%)',
                            fontSize: 30,
                            color: '#9ca3af',
                          }}
                        />
                      </Box>
                      <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                        {badge.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        {badge.description}
                      </Typography>
                      {badge.progress !== undefined && (
                        <Box sx={{ mt: 2 }}>
                          <Typography variant="caption" color="text.secondary">
                            Progress: {badge.progress} / {badge.requirement}
                          </Typography>
                          <LinearProgress
                            variant="determinate"
                            value={(badge.progress / badge.requirement) * 100}
                            sx={{ mt: 1, borderRadius: 2 }}
                          />
                        </Box>
                      )}
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}

        {/* Certificates Tab */}
        {tabValue === 1 && (
          <Box>
            {certificatesEarned.length > 0 ? (
              <Grid container spacing={3}>
                {certificatesEarned.map((enrollment) => (
                  <Grid item xs={12} md={6} key={enrollment._id}>
                    <Card
                      sx={{
                        borderRadius: 2,
                        border: '2px solid #ffda1b',
                        transition: 'transform 0.2s',
                        '&:hover': {
                          transform: 'translateY(-4px)',
                        },
                      }}
                    >
                      <CardContent>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                          <WorkspacePremium sx={{ fontSize: 50, color: '#ffda1b', mr: 2 }} />
                          <Box sx={{ flex: 1 }}>
                            <Typography variant="h6" sx={{ fontWeight: 600 }}>
                              {enrollment.course.title}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Certificate of Completion
                            </Typography>
                          </Box>
                        </Box>

                        <Box sx={{ mb: 2 }}>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            Completed on
                          </Typography>
                          <Typography variant="body1" sx={{ fontWeight: 600 }}>
                            {new Date(enrollment.completedAt).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                            })}
                          </Typography>
                        </Box>

                        {enrollment.rating && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                            <Star sx={{ color: '#ffda1b' }} />
                            <Typography variant="body2">
                              You rated this course {enrollment.rating}/5
                            </Typography>
                          </Box>
                        )}

                        <Button
                          fullWidth
                          variant="contained"
                          startIcon={<Download />}
                          onClick={() => handleDownloadCertificate(enrollment)}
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
                          View Certificate
                        </Button>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            ) : (
              <Box sx={{ textAlign: 'center', py: 8 }}>
                <WorkspacePremium sx={{ fontSize: 80, color: '#e2e8f0', mb: 2 }} />
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  No certificates earned yet
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  Complete courses to earn certificates
                </Typography>
                <Button
                  variant="contained"
                  onClick={() => window.location.href = '/courses'}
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
          </Box>
        )}
      </Container>

      {/* Certificate Preview Dialog */}
      <Dialog
        open={Boolean(selectedCertificate)}
        onClose={handleCloseCertificate}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Certificate of Completion
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Paper
            sx={{
              p: 6,
              background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
              border: '8px double #ffda1b',
              borderRadius: 2,
              textAlign: 'center',
            }}
          >
            <WorkspacePremium sx={{ fontSize: 80, color: '#ffda1b', mb: 2 }} />
            <Typography variant="h4" sx={{ fontWeight: 600, mb: 2 }}>
              Certificate of Completion
            </Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              This is to certify that
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 600, mb: 3, color: '#232536' }}>
              [Student Name]
            </Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              has successfully completed the course
            </Typography>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 3, color: '#3b82f6' }}>
              {selectedCertificate?.course.title}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
              Completed on {new Date(selectedCertificate?.completedAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'space-around', mt: 4 }}>
              <Box>
                <Typography variant="body2" color="text.secondary">
                  __________________
                </Typography>
                <Typography variant="caption">Instructor Signature</Typography>
              </Box>
              <Box>
                <Typography variant="body2" color="text.secondary">
                  __________________
                </Typography>
                <Typography variant="caption">Date Issued</Typography>
              </Box>
            </Box>
          </Paper>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseCertificate}>Close</Button>
          <Button
            onClick={handlePrintCertificate}
            variant="contained"
            startIcon={<Download />}
            sx={{
              backgroundColor: '#ffda1b',
              color: '#232536',
              '&:hover': {
                backgroundColor: '#232536',
                color: '#fff',
              },
            }}
          >
            Download PDF
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Achievements;
