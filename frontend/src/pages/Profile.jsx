import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Grid,
  Paper,
  Typography,
  TextField,
  Button,
  Divider,
  Switch,
  FormControlLabel,
  Card,
  CardContent,
  Alert,
  CircularProgress,
  Avatar,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  Chip
} from '@mui/material';
import {
  Person,
  Email,
  Phone,
  LocationOn,
  Edit,
  Save,
  Camera,
  ArrowBack,
  Timer
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import EnhancedNavbar from '../components/EnhancedNavbar';

const Profile = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [avatarDialog, setAvatarDialog] = useState(false);
  const [recentActivity, setRecentActivity] = useState([]);

  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    bio: user?.bio || '',
    location: user?.location || '',
    avatar: user?.avatar || ''
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        bio: user.bio || '',
        location: user.location || '',
        avatar: user.avatar || ''
      });
    }
  }, [user]);

  useEffect(() => {
    const loadRecentActivity = async () => {
      try {
        const { activityAPI } = await import('../utils/api');
        const response = await activityAPI.getActivityHistory({ limit: 10 });
        const activities = response.data?.activities || response.activities || [];
        
        const formattedActivity = activities.map(activity => ({
          lessonTitle: activity.lessonTitle || 'Lesson',
          courseTitle: activity.courseTitle || 'Course',
          eventType: activity.eventType || 'study_session',
          timestamp: activity.timestamp
        }));
        
        setRecentActivity(formattedActivity);
      } catch (err) {
        console.error('Failed to load recent activity:', err);
      }
    };
    
    if (user) {
      loadRecentActivity();
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      setError('');
      // API call would go here
      setSuccess('Profile updated successfully!');
      setEditing(false);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({
          ...prev,
          avatar: reader.result
        }));
      };
      reader.readAsDataURL(file);
    }
    setAvatarDialog(false);
  };

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
      <EnhancedNavbar />

      <Container maxWidth="lg" sx={{ py: 4 }}>
        {/* Back Button */}
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate('/student/dashboard')}
          sx={{ mb: 3 }}
        >
          Back to Dashboard
        </Button>

        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 600, color: '#232536', mb: 1 }}>
            My Profile
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage your personal information and preferences
          </Typography>
        </Box>

        {success && (
          <Alert severity="success" sx={{ mb: 3, borderRadius: 2 }} onClose={() => setSuccess('')}>
            {success}
          </Alert>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        <Grid container spacing={3}>
          {/* Avatar Section */}
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 3, borderRadius: 2, textAlign: 'center' }}>
              <Box sx={{ position: 'relative', display: 'inline-block', mb: 2 }}>
                <Avatar
                  sx={{
                    width: 150,
                    height: 150,
                    backgroundColor: '#ffda1b',
                    color: '#232536',
                    fontSize: '3rem',
                    fontWeight: 600
                  }}
                  src={formData.avatar}
                >
                  {!formData.avatar && formData.name?.charAt(0)?.toUpperCase()}
                </Avatar>
                <IconButton
                  sx={{
                    position: 'absolute',
                    bottom: 0,
                    right: 0,
                    backgroundColor: '#232536',
                    color: '#ffda1b',
                    '&:hover': {
                      backgroundColor: '#ffda1b',
                      color: '#232536'
                    }
                  }}
                  size="small"
                  onClick={() => setAvatarDialog(true)}
                >
                  <Camera />
                </IconButton>
              </Box>

              <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
                {formData.name}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {user?.role === 'mentor' ? 'Mentor' : 'Student'}
              </Typography>

              <Divider sx={{ my: 2 }} />

              <Box sx={{ textAlign: 'left' }}>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                  MEMBER SINCE
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                </Typography>
              </Box>
            </Paper>
          </Grid>

          {/* Profile Form */}
          <Grid item xs={12} md={8}>
            <Paper sx={{ p: 3, borderRadius: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Personal Information
                </Typography>
                <Button
                  startIcon={editing ? <Save /> : <Edit />}
                  onClick={() => {
                    if (editing) {
                      handleSave();
                    } else {
                      setEditing(true);
                    }
                  }}
                  disabled={loading}
                  variant={editing ? 'contained' : 'outlined'}
                  sx={{
                    backgroundColor: editing ? '#ffda1b' : 'transparent',
                    color: editing ? '#232536' : '#232536'
                  }}
                >
                  {editing ? 'Save' : 'Edit'}
                </Button>
              </Box>

              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Full Name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    disabled={!editing}
                    InputProps={{ startAdornment: <Person sx={{ mr: 1, color: '#9ca3af' }} /> }}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={true}
                    InputProps={{ startAdornment: <Email sx={{ mr: 1, color: '#9ca3af' }} /> }}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    disabled={!editing}
                    placeholder="+1 (555) 000-0000"
                    InputProps={{ startAdornment: <Phone sx={{ mr: 1, color: '#9ca3af' }} /> }}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Location"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    disabled={!editing}
                    placeholder="City, Country"
                    InputProps={{ startAdornment: <LocationOn sx={{ mr: 1, color: '#9ca3af' }} /> }}
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Bio"
                    name="bio"
                    value={formData.bio}
                    onChange={handleChange}
                    disabled={!editing}
                    multiline
                    rows={4}
                    placeholder="Tell us about yourself..."
                  />
                </Grid>
              </Grid>
            </Paper>

            {/* Account Info */}
            <Paper sx={{ p: 3, borderRadius: 2, mt: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
                Account Information
              </Typography>

              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <Card sx={{ backgroundColor: '#f9fafb', border: '1px solid #e2e8f0' }}>
                    <CardContent>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                        Role
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600, textTransform: 'capitalize' }}>
                        {user?.role}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Card sx={{ backgroundColor: '#f9fafb', border: '1px solid #e2e8f0' }}>
                    <CardContent>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                        Account Status
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: '#10b981' }}>
                        Active
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </Paper>
          </Grid>

          {/* Recent Activity */}
          <Grid item xs={12}>
            <Paper sx={{ p: 3, borderRadius: 2 }}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, color: '#232536' }}>
                Recent Activity
              </Typography>
              {recentActivity.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Timer sx={{ fontSize: 60, color: '#e2e8f0', mb: 2 }} />
                  <Typography variant="body2" color="text.secondary">
                    No activity recorded yet
                  </Typography>
                </Box>
              ) : (
                <List>
                  {recentActivity.slice(0, 10).map((activity, index) => (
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
                                  height: 20,
                                  textTransform: 'capitalize'
                                }}
                              />
                              <Typography component="span" variant="caption" display="block" sx={{ mt: 0.5 }}>
                                {new Date(activity.timestamp).toLocaleString()}
                              </Typography>
                            </>
                          }
                        />
                      </ListItem>
                      {index < recentActivity.slice(0, 10).length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              )}
            </Paper>
          </Grid>
        </Grid>
      </Container>

      {/* Avatar Upload Dialog */}
      <Dialog open={avatarDialog} onClose={() => setAvatarDialog(false)}>
        <DialogTitle>Upload Avatar</DialogTitle>
        <DialogContent>
          <Box sx={{ py: 2 }}>
            <input
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              style={{ display: 'none' }}
              id="avatar-upload"
            />
            <label htmlFor="avatar-upload">
              <Button
                component="span"
                variant="contained"
                startIcon={<Camera />}
                fullWidth
                sx={{
                  backgroundColor: '#ffda1b',
                  color: '#232536',
                  '&:hover': {
                    backgroundColor: '#232536',
                    color: '#fff'
                  }
                }}
              >
                Choose Image
              </Button>
            </label>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAvatarDialog(false)}>Cancel</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Profile;
