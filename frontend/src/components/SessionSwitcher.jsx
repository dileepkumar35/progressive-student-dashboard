import React, { useState, useEffect } from 'react';
import {
  Box,
  IconButton,
  Menu,
  MenuItem,
  Chip,
  Typography,
  Divider,
  Avatar
} from '@mui/material';
import { SwapHoriz, Person, School } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const SessionSwitcher = () => {
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [currentSession, setCurrentSession] = useState(null);

  useEffect(() => {
    checkSessions();
  }, []);

  const checkSessions = () => {
    const studentUser = localStorage.getItem('user_student');
    const mentorUser = localStorage.getItem('user_mentor');
    const activeSessions = [];

    if (studentUser) {
      activeSessions.push({
        role: 'student',
        user: JSON.parse(studentUser)
      });
    }

    if (mentorUser) {
      activeSessions.push({
        role: 'mentor',
        user: JSON.parse(mentorUser)
      });
    }

    setSessions(activeSessions);

    // Determine current session from URL
    const path = window.location.pathname;
    if (path.includes('mentor')) {
      setCurrentSession('mentor');
    } else if (path.includes('student')) {
      setCurrentSession('student');
    }
  };

  const handleOpen = (event) => {
    setAnchorEl(event.currentTarget);
    checkSessions(); // Refresh sessions when opening
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const switchSession = (role) => {
    const path = role === 'mentor' ? '/mentor/dashboard' : '/student/dashboard';
    navigate(path);
    window.location.reload(); // Reload to update context
    handleClose();
  };

  // Don't show if only one session
  if (sessions.length <= 1) {
    return null;
  }

  return (
    <Box>
      <IconButton
        onClick={handleOpen}
        sx={{
          color: 'white',
          '&:hover': {
            backgroundColor: 'rgba(255, 218, 27, 0.1)'
          }
        }}
      >
        <SwapHoriz />
      </IconButton>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        PaperProps={{
          sx: {
            minWidth: 250,
            mt: 1
          }
        }}
      >
        <Box sx={{ px: 2, py: 1 }}>
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
            SWITCH SESSION
          </Typography>
        </Box>
        <Divider />

        {sessions.map((session) => (
          <MenuItem
            key={session.role}
            onClick={() => switchSession(session.role)}
            selected={currentSession === session.role}
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              py: 1.5
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Avatar
                sx={{
                  width: 32,
                  height: 32,
                  backgroundColor: session.role === 'mentor' ? '#232536' : '#ffda1b',
                  color: session.role === 'mentor' ? '#ffda1b' : '#232536'
                }}
              >
                {session.role === 'mentor' ? <School sx={{ fontSize: 18 }} /> : <Person sx={{ fontSize: 18 }} />}
              </Avatar>
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  {session.user.name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {session.user.email}
                </Typography>
              </Box>
            </Box>
            <Chip
              label={session.role.charAt(0).toUpperCase() + session.role.slice(1)}
              size="small"
              sx={{
                backgroundColor: session.role === 'mentor' ? '#232536' : '#ffda1b',
                color: session.role === 'mentor' ? 'white' : '#232536',
                fontWeight: 600,
                fontSize: '0.7rem'
              }}
            />
          </MenuItem>
        ))}
      </Menu>
    </Box>
  );
};

export default SessionSwitcher;
