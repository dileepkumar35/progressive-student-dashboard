import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  IconButton,
  Chip,
  Snackbar,
  Alert
} from '@mui/material';
import {
  PlayArrow,
  Pause,
  Stop,
  Timer as TimerIcon
} from '@mui/icons-material';

const StudyTimer = ({ enrollmentId, lessonId, onTimeTracked, courseName }) => {
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [displayTime, setDisplayTime] = useState('00:00:00');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const intervalRef = useRef(null);
  const startTimeRef = useRef(null);
  const pausedTimeRef = useRef(0);

  // Format seconds to HH:MM:SS
  const formatTime = (totalSeconds) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  // Update display time
  useEffect(() => {
    setDisplayTime(formatTime(elapsedSeconds));
  }, [elapsedSeconds]);

  // Timer tick
  useEffect(() => {
    if (isRunning && !isPaused) {
      intervalRef.current = setInterval(() => {
        setElapsedSeconds(prev => prev + 1);
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, isPaused]);

  const handleStart = () => {
    if (!isRunning) {
      // Fresh start
      startTimeRef.current = Date.now();
      pausedTimeRef.current = 0;
      setElapsedSeconds(0);
      setIsRunning(true);
      setIsPaused(false);
    }
  };

  const handlePause = () => {
    if (isRunning && !isPaused) {
      setIsPaused(true);
      pausedTimeRef.current = elapsedSeconds;
    }
  };

  const handleResume = () => {
    if (isRunning && isPaused) {
      setIsPaused(false);
    }
  };

  const handleStop = async () => {
    if (isRunning && elapsedSeconds > 0) {
      // Stop the timer
      setIsRunning(false);
      setIsPaused(false);
      
      // Calculate time in minutes (rounded up)
      const timeSpentMinutes = Math.ceil(elapsedSeconds / 60);
      
      // Notify parent component
      if (onTimeTracked && timeSpentMinutes > 0) {
        try {
          await onTimeTracked(timeSpentMinutes, lessonId || null);
          setSnackbar({
            open: true,
            message: `✅ Saved ${timeSpentMinutes} minute${timeSpentMinutes !== 1 ? 's' : ''} of study time!`,
            severity: 'success'
          });
        } catch (error) {
          setSnackbar({
            open: true,
            message: `❌ Failed to save study time: ${error.message}`,
            severity: 'error'
          });
          console.error('Failed to save time:', error);
        }
      }
      
      // Reset timer
      setElapsedSeconds(0);
      startTimeRef.current = null;
      pausedTimeRef.current = 0;
    } else {
      // Just reset if no time elapsed
      setIsRunning(false);
      setIsPaused(false);
      setElapsedSeconds(0);
    }
  };

  const getTimerColor = () => {
    if (!isRunning) return '#9ca3af';
    if (isPaused) return '#f59e0b';
    return '#10b981';
  };

  const getStatusText = () => {
    if (!isRunning) return 'Ready to start';
    if (isPaused) return 'Paused';
    return 'Studying...';
  };

  return (
    <Paper 
      sx={{ 
        p: 2, 
        borderRadius: 2,
        border: `2px solid ${getTimerColor()}`,
        backgroundColor: '#fafafa',
        transition: 'all 0.3s ease'
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <TimerIcon sx={{ color: getTimerColor(), fontSize: 28 }} />
          <Typography variant="h6" sx={{ fontWeight: 600, color: '#232536' }}>
            Study Timer
          </Typography>
        </Box>
        <Chip 
          label={getStatusText()} 
          size="small"
          sx={{
            backgroundColor: getTimerColor(),
            color: 'white',
            fontWeight: 600,
            fontSize: '0.75rem'
          }}
        />
      </Box>

      {courseName && (
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
          {courseName}
        </Typography>
      )}

      {/* Timer Display */}
      <Box 
        sx={{ 
          textAlign: 'center', 
          py: 3, 
          mb: 2,
          backgroundColor: 'white',
          borderRadius: 2,
          border: '1px solid #e2e8f0'
        }}
      >
        <Typography 
          variant="h2" 
          sx={{ 
            fontWeight: 700, 
            color: getTimerColor(),
            fontFamily: 'monospace',
            letterSpacing: 2
          }}
        >
          {displayTime}
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
          {elapsedSeconds >= 60 ? `${Math.floor(elapsedSeconds / 60)} minute${Math.floor(elapsedSeconds / 60) !== 1 ? 's' : ''}` : 'Less than a minute'}
        </Typography>
      </Box>

      {/* Control Buttons */}
      <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
        {!isRunning ? (
          <Button
            variant="contained"
            startIcon={<PlayArrow />}
            onClick={handleStart}
            sx={{
              backgroundColor: '#10b981',
              color: 'white',
              fontWeight: 600,
              px: 3,
              '&:hover': {
                backgroundColor: '#059669'
              }
            }}
          >
            Start
          </Button>
        ) : (
          <>
            {!isPaused ? (
              <Button
                variant="contained"
                startIcon={<Pause />}
                onClick={handlePause}
                sx={{
                  backgroundColor: '#f59e0b',
                  color: 'white',
                  fontWeight: 600,
                  '&:hover': {
                    backgroundColor: '#d97706'
                  }
                }}
              >
                Pause
              </Button>
            ) : (
              <Button
                variant="contained"
                startIcon={<PlayArrow />}
                onClick={handleResume}
                sx={{
                  backgroundColor: '#10b981',
                  color: 'white',
                  fontWeight: 600,
                  '&:hover': {
                    backgroundColor: '#059669'
                  }
                }}
              >
                Resume
              </Button>
            )}
            <Button
              variant="contained"
              startIcon={<Stop />}
              onClick={handleStop}
              sx={{
                backgroundColor: '#ef4444',
                color: 'white',
                fontWeight: 600,
                '&:hover': {
                  backgroundColor: '#dc2626'
                }
              }}
            >
              Stop & Save
            </Button>
          </>
        )}
      </Box>

      {elapsedSeconds > 0 && (
        <Typography 
          variant="caption" 
          color="text.secondary" 
          sx={{ 
            display: 'block', 
            textAlign: 'center', 
            mt: 2,
            fontStyle: 'italic'
          }}
        >
          {isRunning ? 'Click "Stop & Save" to record your study time' : ''}
        </Typography>
      )}

      {/* Snackbar for feedback */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          onClose={() => setSnackbar({ ...snackbar, open: false })} 
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Paper>
  );
};

export default StudyTimer;
