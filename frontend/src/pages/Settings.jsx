import React, { useState } from 'react';
import {
  Box,
  Container,
  Grid,
  Paper,
  Typography,
  Button,
  Divider,
  Switch,
  FormControlLabel,
  Card,
  CardContent,
  Alert,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField
} from '@mui/material';
import {
  Settings,
  NotificationsActive,
  Lock,
  Palette,
  Security,
  PrivacyTip,
  Notifications,
  Email,
  Message,
  DateRange,
  DeleteOutline,
  ArrowBack,
  PhoneAndroid
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import EnhancedNavbar from '../components/EnhancedNavbar';

const SettingsPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [tabValue, setTabValue] = useState(0);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState('');

  // Notification Settings
  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    pushNotifications: true,
    courseUpdates: true,
    lessonsReminders: true,
    weeklyDigest: true,
    promotions: false
  });

  // Privacy Settings
  const [privacySettings, setPrivacySettings] = useState({
    profilePublic: false,
    showActivity: true,
    showAchievements: true,
    allowMessages: true
  });

  // Display Settings
  const [displaySettings, setDisplaySettings] = useState({
    theme: 'light',
    language: 'en',
    timezone: 'UTC',
    compactMode: false
  });

  const handleNotificationChange = (key) => {
    setNotificationSettings(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handlePrivacyChange = (key) => {
    setPrivacySettings(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleDisplayChange = (key, value) => {
    setDisplaySettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleSaveSettings = () => {
    // API call to save settings
    alert('Settings saved successfully!');
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirm === 'DELETE') {
      // API call to delete account
      setDeleteDialog(false);
      navigate('/login');
    }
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
            Settings
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage your account preferences and settings
          </Typography>
        </Box>

        <Grid container spacing={3}>
          {/* Sidebar Tabs */}
          <Grid item xs={12} md={3}>
            <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
              <List sx={{ p: 0 }}>
                {[
                  { label: 'Notifications', icon: NotificationsActive, index: 0 },
                  { label: 'Privacy & Security', icon: Security, index: 1 },
                  { label: 'Display', icon: Palette, index: 2 }
                ].map((item) => (
                  <ListItem
                    button
                    key={item.index}
                    selected={tabValue === item.index}
                    onClick={() => setTabValue(item.index)}
                    sx={{
                      backgroundColor: tabValue === item.index ? '#f0f0f0' : 'transparent',
                      borderLeft: tabValue === item.index ? '4px solid #ffda1b' : '4px solid transparent',
                      '&:hover': { backgroundColor: '#f9fafb' }
                    }}
                  >
                    <ListItemIcon sx={{ color: tabValue === item.index ? '#ffda1b' : '#9ca3af' }}>
                      <item.icon />
                    </ListItemIcon>
                    <ListItemText primary={item.label} />
                  </ListItem>
                ))}
              </List>
            </Paper>
          </Grid>

          {/* Settings Content */}
          <Grid item xs={12} md={9}>
            <Paper sx={{ p: 3, borderRadius: 2 }}>
              {/* Notifications Tab */}
              {tabValue === 0 && (
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
                    Notification Preferences
                  </Typography>

                  <Box sx={{ mb: 3 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 2 }}>
                      Email Notifications
                    </Typography>
                    <List disablePadding>
                      {[
                        { key: 'emailNotifications', label: 'Email Notifications', description: 'Receive emails about your activity' },
                        { key: 'courseUpdates', label: 'Course Updates', description: 'Get notified about new lessons and updates' },
                        { key: 'lessonsReminders', label: 'Learning Reminders', description: 'Daily reminders to continue learning' },
                        { key: 'weeklyDigest', label: 'Weekly Digest', description: 'Summary of your weekly progress' }
                      ].map((item) => (
                        <Box key={item.key} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 2, borderBottom: '1px solid #e2e8f0' }}>
                          <Box>
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                              {item.label}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {item.description}
                            </Typography>
                          </Box>
                          <Switch
                            checked={notificationSettings[item.key]}
                            onChange={() => handleNotificationChange(item.key)}
                          />
                        </Box>
                      ))}
                    </List>
                  </Box>

                  <Divider sx={{ my: 3 }} />

                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 2 }}>
                      Push Notifications
                    </Typography>
                    <List disablePadding>
                      {[
                        { key: 'pushNotifications', label: 'Push Notifications', description: 'Receive push notifications on your device' },
                        { key: 'promotions', label: 'Promotional Offers', description: 'Special offers and promotions' }
                      ].map((item) => (
                        <Box key={item.key} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 2, borderBottom: '1px solid #e2e8f0' }}>
                          <Box>
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                              {item.label}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {item.description}
                            </Typography>
                          </Box>
                          <Switch
                            checked={notificationSettings[item.key]}
                            onChange={() => handleNotificationChange(item.key)}
                          />
                        </Box>
                      ))}
                    </List>
                  </Box>
                </Box>
              )}

              {/* Privacy & Security Tab */}
              {tabValue === 1 && (
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
                    Privacy & Security Settings
                  </Typography>

                  <Box sx={{ mb: 3 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 2 }}>
                      Privacy Controls
                    </Typography>
                    <List disablePadding>
                      {[
                        { key: 'profilePublic', label: 'Public Profile', description: 'Make your profile visible to other users' },
                        { key: 'showActivity', label: 'Show Activity', description: 'Display your learning activity' },
                        { key: 'showAchievements', label: 'Show Achievements', description: 'Display your badges and certificates' },
                        { key: 'allowMessages', label: 'Allow Messages', description: 'Let others send you messages' }
                      ].map((item) => (
                        <Box key={item.key} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 2, borderBottom: '1px solid #e2e8f0' }}>
                          <Box>
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                              {item.label}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {item.description}
                            </Typography>
                          </Box>
                          <Switch
                            checked={privacySettings[item.key]}
                            onChange={() => handlePrivacyChange(item.key)}
                          />
                        </Box>
                      ))}
                    </List>
                  </Box>

                  <Divider sx={{ my: 3 }} />

                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 2 }}>
                      Security
                    </Typography>
                    <Button
                      variant="outlined"
                      startIcon={<Lock />}
                      fullWidth
                      sx={{ mb: 2 }}
                    >
                      Change Password
                    </Button>
                    <Button
                      variant="outlined"
                      startIcon={<PhoneAndroid />}
                      fullWidth
                    >
                      Enable Two-Factor Authentication
                    </Button>
                  </Box>

                  <Divider sx={{ my: 3 }} />

                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 2, color: 'error.main' }}>
                      Danger Zone
                    </Typography>
                    <Button
                      variant="outlined"
                      color="error"
                      startIcon={<DeleteOutline />}
                      fullWidth
                      onClick={() => setDeleteDialog(true)}
                    >
                      Delete Account
                    </Button>
                  </Box>
                </Box>
              )}

              {/* Display Tab */}
              {tabValue === 2 && (
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
                    Display & Preferences
                  </Typography>

                  <Box sx={{ mb: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 2, borderBottom: '1px solid #e2e8f0' }}>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          Theme
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Choose your preferred theme
                        </Typography>
                      </Box>
                      <select
                        value={displaySettings.theme}
                        onChange={(e) => handleDisplayChange('theme', e.target.value)}
                        style={{
                          padding: '8px 12px',
                          borderRadius: '4px',
                          border: '1px solid #e2e8f0',
                          fontFamily: 'inherit'
                        }}
                      >
                        <option value="light">Light</option>
                        <option value="dark">Dark</option>
                        <option value="auto">Auto</option>
                      </select>
                    </Box>

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 2, borderBottom: '1px solid #e2e8f0' }}>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          Language
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Select your language
                        </Typography>
                      </Box>
                      <select
                        value={displaySettings.language}
                        onChange={(e) => handleDisplayChange('language', e.target.value)}
                        style={{
                          padding: '8px 12px',
                          borderRadius: '4px',
                          border: '1px solid #e2e8f0',
                          fontFamily: 'inherit'
                        }}
                      >
                        <option value="en">English</option>
                        <option value="es">Spanish</option>
                        <option value="fr">French</option>
                        <option value="de">German</option>
                      </select>
                    </Box>

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 2 }}>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          Compact Mode
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Use a more compact interface
                        </Typography>
                      </Box>
                      <Switch
                        checked={displaySettings.compactMode}
                        onChange={(e) => handleDisplayChange('compactMode', e.target.checked)}
                      />
                    </Box>
                  </Box>
                </Box>
              )}

              <Divider sx={{ my: 3 }} />

              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                <Button variant="outlined">Cancel</Button>
                <Button
                  variant="contained"
                  onClick={handleSaveSettings}
                  sx={{
                    backgroundColor: '#ffda1b',
                    color: '#232536',
                    '&:hover': {
                      backgroundColor: '#232536',
                      color: '#fff'
                    }
                  }}
                >
                  Save Changes
                </Button>
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </Container>

      {/* Delete Account Dialog */}
      <Dialog open={deleteDialog} onClose={() => setDeleteDialog(false)}>
        <DialogTitle sx={{ color: 'error.main', fontWeight: 600 }}>Delete Account</DialogTitle>
        <DialogContent>
          <Box sx={{ py: 2 }}>
            <Alert severity="warning" sx={{ mb: 2 }}>
              This action cannot be undone. All your data will be permanently deleted.
            </Alert>
            <Typography variant="body2" sx={{ mb: 2 }}>
              Type <strong>DELETE</strong> to confirm deletion:
            </Typography>
            <TextField
              fullWidth
              placeholder="Type DELETE to confirm"
              value={deleteConfirm}
              onChange={(e) => setDeleteConfirm(e.target.value)}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setDeleteDialog(false); setDeleteConfirm(''); }}>
            Cancel
          </Button>
          <Button
            onClick={handleDeleteAccount}
            disabled={deleteConfirm !== 'DELETE'}
            color="error"
            variant="contained"
          >
            Delete Account
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SettingsPage;
