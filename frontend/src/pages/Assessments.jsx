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
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  LinearProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import {
  Quiz,
  CheckCircle,
  Cancel,
  Timer,
  EmojiEvents,
  TrendingUp
} from '@mui/icons-material';
import { courseAPI } from '../utils/api';
import EnhancedNavbar from '../components/EnhancedNavbar';

const Assessments = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [quizStarted, setQuizStarted] = useState(false);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [score, setScore] = useState(null);
  const [timeLeft, setTimeLeft] = useState(null);

  // Mock quiz data (in production, fetch from API)
  const mockQuizzes = [
    {
      id: 1,
      courseId: 'course1',
      title: 'JavaScript Fundamentals Quiz',
      description: 'Test your knowledge of JavaScript basics',
      duration: 30, // minutes
      totalQuestions: 10,
      passingScore: 70,
      attempts: 2,
      bestScore: 85,
      questions: [
        {
          id: 'q1',
          question: 'What is a closure in JavaScript?',
          options: [
            'A function that has access to variables in its outer scope',
            'A way to close browser windows',
            'A type of loop',
            'A CSS property'
          ],
          correctAnswer: 0
        },
        {
          id: 'q2',
          question: 'What does "this" keyword refer to in JavaScript?',
          options: [
            'The previous object',
            'The current object context',
            'The window object always',
            'The parent object'
          ],
          correctAnswer: 1
        },
        {
          id: 'q3',
          question: 'What is the difference between let and var?',
          options: [
            'No difference',
            'let has block scope, var has function scope',
            'var is newer than let',
            'let cannot be reassigned'
          ],
          correctAnswer: 1
        }
      ]
    },
    {
      id: 2,
      courseId: 'course2',
      title: 'React Basics Assessment',
      description: 'Evaluate your React fundamentals',
      duration: 45,
      totalQuestions: 15,
      passingScore: 70,
      attempts: 1,
      bestScore: 90
    },
    {
      id: 3,
      courseId: 'course3',
      title: 'Node.js Backend Quiz',
      description: 'Test your backend development skills',
      duration: 60,
      totalQuestions: 20,
      passingScore: 75,
      attempts: 0,
      bestScore: null
    }
  ];

  useEffect(() => {
    loadCourses();
  }, []);

  useEffect(() => {
    if (quizStarted && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0) {
      handleSubmitQuiz();
    }
  }, [quizStarted, timeLeft]);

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

  const handleStartQuiz = (quiz) => {
    setSelectedQuiz(quiz);
    setQuizStarted(true);
    setCurrentQuestion(0);
    setAnswers({});
    setQuizCompleted(false);
    setTimeLeft(quiz.duration * 60); // Convert minutes to seconds
  };

  const handleAnswerChange = (questionId, answerIndex) => {
    setAnswers({ ...answers, [questionId]: answerIndex });
  };

  const handleNextQuestion = () => {
    if (currentQuestion < selectedQuiz.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmitQuiz = () => {
    // Calculate score
    let correct = 0;
    selectedQuiz.questions.forEach((question) => {
      if (answers[question.id] === question.correctAnswer) {
        correct++;
      }
    });

    const finalScore = Math.round((correct / selectedQuiz.questions.length) * 100);
    setScore(finalScore);
    setQuizCompleted(true);
    setQuizStarted(false);
  };

  const handleCloseResults = () => {
    setSelectedQuiz(null);
    setQuizCompleted(false);
    setScore(null);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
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

  // Quiz View
  if (quizStarted && selectedQuiz) {
    const question = selectedQuiz.questions[currentQuestion];
    const progress = ((currentQuestion + 1) / selectedQuiz.questions.length) * 100;

    return (
      <Box sx={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
        <EnhancedNavbar />
        
        <Container maxWidth="md" sx={{ py: 4 }}>
          <Paper sx={{ p: 4, borderRadius: 2 }}>
            {/* Quiz Header */}
            <Box sx={{ mb: 4 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h5" sx={{ fontWeight: 600 }}>
                  {selectedQuiz.title}
                </Typography>
                <Chip
                  icon={<Timer />}
                  label={formatTime(timeLeft)}
                  color={timeLeft < 300 ? 'error' : 'primary'}
                />
              </Box>

              <Box sx={{ mb: 2 }}>
                <Typography variant="caption" color="text.secondary">
                  Question {currentQuestion + 1} of {selectedQuiz.questions.length}
                </Typography>
                <LinearProgress variant="determinate" value={progress} sx={{ mt: 1 }} />
              </Box>
            </Box>

            {/* Question */}
            <Box sx={{ mb: 4 }}>
              <Typography variant="h6" sx={{ mb: 3 }}>
                {question.question}
              </Typography>

              <FormControl component="fieldset" fullWidth>
                <RadioGroup
                  value={answers[question.id] !== undefined ? answers[question.id] : ''}
                  onChange={(e) => handleAnswerChange(question.id, parseInt(e.target.value))}
                >
                  {question.options.map((option, index) => (
                    <Paper
                      key={index}
                      sx={{
                        p: 2,
                        mb: 2,
                        cursor: 'pointer',
                        border: answers[question.id] === index ? '2px solid #3b82f6' : '1px solid #e2e8f0',
                        '&:hover': {
                          backgroundColor: '#f9fafb',
                        },
                      }}
                      onClick={() => handleAnswerChange(question.id, index)}
                    >
                      <FormControlLabel
                        value={index}
                        control={<Radio />}
                        label={option}
                        sx={{ width: '100%', margin: 0 }}
                      />
                    </Paper>
                  ))}
                </RadioGroup>
              </FormControl>
            </Box>

            {/* Navigation */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Button
                onClick={handlePreviousQuestion}
                disabled={currentQuestion === 0}
              >
                Previous
              </Button>

              {currentQuestion === selectedQuiz.questions.length - 1 ? (
                <Button
                  variant="contained"
                  onClick={handleSubmitQuiz}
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
                  Submit Quiz
                </Button>
              ) : (
                <Button
                  variant="contained"
                  onClick={handleNextQuestion}
                  disabled={answers[question.id] === undefined}
                >
                  Next
                </Button>
              )}
            </Box>
          </Paper>
        </Container>
      </Box>
    );
  }

  // Results Dialog
  const ResultsDialog = () => (
    <Dialog open={quizCompleted} onClose={handleCloseResults} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ textAlign: 'center', pt: 4 }}>
        {score >= selectedQuiz?.passingScore ? (
          <CheckCircle sx={{ fontSize: 80, color: '#10b981', mb: 2 }} />
        ) : (
          <Cancel sx={{ fontSize: 80, color: '#ef4444', mb: 2 }} />
        )}
      </DialogTitle>
      <DialogContent sx={{ textAlign: 'center' }}>
        <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
          {score >= selectedQuiz?.passingScore ? 'Congratulations!' : 'Keep Practicing!'}
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          {score >= selectedQuiz?.passingScore
            ? 'You passed the assessment!'
            : 'You need more practice. Try again!'}
        </Typography>

        <Paper sx={{ p: 3, backgroundColor: '#f9fafb', mb: 2 }}>
          <Typography variant="h2" sx={{ fontWeight: 600, color: score >= selectedQuiz?.passingScore ? '#10b981' : '#ef4444' }}>
            {score}%
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Your Score
          </Typography>
        </Paper>

        <Grid container spacing={2}>
          <Grid item xs={6}>
            <Typography variant="body2" color="text.secondary">
              Passing Score
            </Typography>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              {selectedQuiz?.passingScore}%
            </Typography>
          </Grid>
          <Grid item xs={6}>
            <Typography variant="body2" color="text.secondary">
              Questions Answered
            </Typography>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              {Object.keys(answers).length} / {selectedQuiz?.questions?.length}
            </Typography>
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'center', pb: 3 }}>
        <Button onClick={handleCloseResults} variant="outlined">
          Close
        </Button>
        <Button
          onClick={() => handleStartQuiz(selectedQuiz)}
          variant="contained"
          sx={{
            backgroundColor: '#ffda1b',
            color: '#232536',
            '&:hover': {
              backgroundColor: '#232536',
              color: '#fff',
            },
          }}
        >
          Retake Quiz
        </Button>
      </DialogActions>
    </Dialog>
  );

  // Main Assessments List
  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
      <EnhancedNavbar />
      
      <Container maxWidth="lg" sx={{ py: 4 }}>
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 600, color: '#232536', mb: 1 }}>
            Assessments
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Test your knowledge and track your progress
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        {/* Quizzes Grid */}
        <Grid container spacing={3}>
          {mockQuizzes.map((quiz) => (
            <Grid item xs={12} md={6} key={quiz.id}>
              <Card sx={{ borderRadius: 2, height: '100%' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 2 }}>
                    <Quiz sx={{ fontSize: 40, color: '#3b82f6', mr: 2 }} />
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
                        {quiz.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {quiz.description}
                      </Typography>
                    </Box>
                  </Box>

                  <Box sx={{ display: 'flex', gap: 1, mb: 3, flexWrap: 'wrap' }}>
                    <Chip label={`${quiz.totalQuestions} questions`} size="small" />
                    <Chip label={`${quiz.duration} min`} size="small" />
                    <Chip label={`Pass: ${quiz.passingScore}%`} size="small" color="primary" />
                  </Box>

                  {quiz.attempts > 0 && (
                    <Paper sx={{ p: 2, mb: 2, backgroundColor: '#f9fafb' }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Box>
                          <Typography variant="caption" color="text.secondary">
                            Best Score
                          </Typography>
                          <Typography variant="h6" sx={{ fontWeight: 600, color: '#10b981' }}>
                            {quiz.bestScore}%
                          </Typography>
                        </Box>
                        <Box>
                          <Typography variant="caption" color="text.secondary">
                            Attempts
                          </Typography>
                          <Typography variant="h6" sx={{ fontWeight: 600 }}>
                            {quiz.attempts}
                          </Typography>
                        </Box>
                      </Box>
                    </Paper>
                  )}

                  <Button
                    fullWidth
                    variant="contained"
                    startIcon={quiz.attempts > 0 ? <TrendingUp /> : <Quiz />}
                    onClick={() => handleStartQuiz(quiz)}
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
                    {quiz.attempts > 0 ? 'Retake Assessment' : 'Start Assessment'}
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {mockQuizzes.length === 0 && (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <Quiz sx={{ fontSize: 80, color: '#e2e8f0', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No assessments available
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Complete some courses to unlock assessments
            </Typography>
          </Box>
        )}
      </Container>

      {ResultsDialog()}
    </Box>
  );
};

export default Assessments;
