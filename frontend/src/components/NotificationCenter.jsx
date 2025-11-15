/**
 * NotificationCenter Component
 * Displays real-time notifications with categories and actions
 * Integrated with EnhancedNavbar
 */

import React, { useState, useEffect } from 'react';
import {
  Menu,
  Box,
  Typography,
  Divider,
  MenuItem,
  Chip,
  Badge,
  ListItemIcon,
  ListItemText,
  Button,
  CircularProgress,
} from '@mui/material';
import {
  Close as CloseIcon,
  NotificationsActive,
  School,
  MenuBook,
  EmojiEvents,
  Star,
  Info,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { notificationService } from '../services/notificationService';

const NotificationCenter = ({ anchorEl, onClose }) => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('all'); // all, unread, course, lesson, achievement

  useEffect(() => {
    if (anchorEl) {
      fetchNotifications();
      // Poll for new notifications every 30 seconds
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [anchorEl]);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      // For now, using mock notifications; will fetch from API when backend ready
      const mockNotifs = notificationService.generateMockNotifications();
      setNotifications(mockNotifs);
      
      // Calculate unread count
      const unread = mockNotifs.filter(n => !n.read).length;
      setUnreadCount(unread);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleNotificationClick = (notification) => {
    // Mark as read
    if (!notification.read) {
      setNotifications(prev =>
        prev.map(n =>
          n.id === notification.id ? { ...n, read: true } : n
        )
      );
    }

    // Navigate to action URL if available
    if (notification.actionUrl) {
      navigate(notification.actionUrl);
      onClose();
    }
  };

  const getNotificationIcon = (type) => {
    const icons = {
      course: <School sx={{ color: '#232536' }} />,
      lesson: <MenuBook sx={{ color: '#232536' }} />,
      achievement: <EmojiEvents sx={{ color: '#ffda1b' }} />,
      grade: <Star sx={{ color: '#ffda1b' }} />,
      message: <Info sx={{ color: '#232536' }} />,
      reminder: <NotificationsActive sx={{ color: '#232536' }} />,
      update: <Info sx={{ color: '#232536' }} />,
    };
    return icons[type] || <Info sx={{ color: '#232536' }} />;
  };

  const getTypeColor = (type) => {
    const colors = {
      course: '#e3f2fd',
      lesson: '#f3e5f5',
      achievement: '#fff3e0',
      grade: '#fce4ec',
      message: '#e0f2f1',
      reminder: '#f1f8e9',
      update: '#eceff1',
    };
    return colors[type] || '#fafafa';
  };

  const filteredNotifications = notifications.filter(n => {
    if (filter === 'all') return true;
    if (filter === 'unread') return !n.read;
    return n.type === filter;
  });

  return (
    <Menu
      anchorEl={anchorEl}
      open={Boolean(anchorEl)}
      onClose={onClose}
      PaperProps={{
        sx: {
          mt: 1.5,
          minWidth: 360,
          maxWidth: 420,
          maxHeight: 500,
          borderRadius: 2,
          boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
          overflow: 'visible',
        },
      }}
    >
      {/* Header */}
      <Box sx={{ px: 2, py: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <NotificationsActive sx={{ color: '#232536', fontSize: 24 }} />
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              Notifications
            </Typography>
            {unreadCount > 0 && (
              <Typography variant="caption" sx={{ color: '#e74c3c' }}>
                {unreadCount} unread
              </Typography>
            )}
          </Box>
        </Box>
        <Badge
          badgeContent={unreadCount}
          color="error"
          sx={{
            '& .MuiBadge-badge': {
              backgroundColor: '#e74c3c',
              fontWeight: 600,
            },
          }}
        />
      </Box>

      <Divider />

      {/* Filter Chips */}
      <Box sx={{ px: 2, py: 1.5, display: 'flex', gap: 1, overflowX: 'auto' }}>
        {[
          { value: 'all', label: 'All' },
          { value: 'unread', label: 'Unread' },
          { value: 'course', label: 'Courses' },
          { value: 'achievement', label: 'Achievements' },
        ].map(filterItem => (
          <Chip
            key={filterItem.value}
            label={filterItem.label}
            size="small"
            onClick={() => setFilter(filterItem.value)}
            sx={{
              backgroundColor: filter === filterItem.value ? '#ffda1b' : '#f0f0f0',
              color: filter === filterItem.value ? '#232536' : '#666',
              fontWeight: filter === filterItem.value ? 600 : 400,
              cursor: 'pointer',
            }}
          />
        ))}
      </Box>

      <Divider />

      {/* Loading State */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
          <CircularProgress size={32} />
        </Box>
      ) : filteredNotifications.length === 0 ? (
        <Box sx={{ px: 2, py: 3, textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            No notifications yet. Great job catching up! 🎉
          </Typography>
        </Box>
      ) : (
        /* Notifications List */
        <Box sx={{ maxHeight: 300, overflowY: 'auto' }}>
          {filteredNotifications.map((notification, index) => (
            <Box key={notification.id}>
              <MenuItem
                onClick={() => handleNotificationClick(notification)}
                sx={{
                  py: 1.5,
                  px: 2,
                  backgroundColor: getTypeColor(notification.type),
                  borderLeft: !notification.read ? '4px solid #ffda1b' : '4px solid transparent',
                  '&:hover': {
                    backgroundColor: notification.type === 'achievement' ? '#ffe0b2' : '#e8e8e8',
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: 40 }}>
                  {getNotificationIcon(notification.type)}
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Typography
                      variant="subtitle2"
                      sx={{
                        fontWeight: notification.read ? 400 : 600,
                        color: '#232536',
                      }}
                    >
                      {notification.title}
                    </Typography>
                  }
                  secondary={
                    <Box sx={{ mt: 0.5 }}>
                      <Typography variant="caption" sx={{ color: '#666' }}>
                        {notification.description}
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{
                          display: 'block',
                          mt: 0.25,
                          color: '#999',
                        }}
                      >
                        {notificationService.formatTime(notification.createdAt)}
                      </Typography>
                    </Box>
                  }
                />
                {!notification.read && (
                  <Box
                    sx={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      backgroundColor: '#ffda1b',
                      ml: 1,
                      flexShrink: 0,
                    }}
                  />
                )}
              </MenuItem>
              {index < filteredNotifications.length - 1 && <Divider sx={{ my: 0 }} />}
            </Box>
          ))}
        </Box>
      )}

      <Divider />

      {/* Footer */}
      <Box sx={{ px: 2, py: 1.5, textAlign: 'center' }}>
        <Button
          fullWidth
          variant="text"
          sx={{
            color: '#232536',
            fontWeight: 500,
            textTransform: 'none',
            '&:hover': {
              backgroundColor: 'rgba(255, 218, 27, 0.1)',
            },
          }}
        >
          View All Notifications
        </Button>
      </Box>
    </Menu>
  );
};

export default NotificationCenter;
