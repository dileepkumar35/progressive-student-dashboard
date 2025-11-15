import React, { useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import {
    Box,
    Container,
    Paper,
    TextField,
    Button,
    Typography,
    Alert,
    Link,
    InputAdornment,
    IconButton
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { Visibility, VisibilityOff, Email, Lock } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

const StyledTextField = styled(TextField)(({ theme }) => ({
    '& .MuiInputLabel-root': {
        color: '#232536',
    },
    '& .MuiInputLabel-root.Mui-focused': {
        color: '#232536',
    },
    '& .MuiOutlinedInput-root': {
        '& fieldset': {
            borderColor: '#232536',
        },
        '&:hover fieldset': {
            borderColor: '#ffda1b',
        },
        '&.Mui-focused fieldset': {
            borderColor: '#232536',
        },
    },
}));

const StyledButton = styled(Button)({
    backgroundColor: '#232536',
    color: 'white',
    fontWeight: 'normal',
    padding: '12px 24px',
    '&:hover': {
        backgroundColor: '#ffda1b',
        color: '#232536',
        fontWeight: 'bold',
    },
});

const Login = () => {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState({});
    const [serverError, setServerError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
        // Clear server error when user starts typing
        if (serverError) {
            setServerError('');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        e.stopPropagation();

        setLoading(true);
        setServerError('');
        setErrors({});

        const result = await login(formData.email, formData.password);

        setLoading(false);

        if (result.success) {
            navigate('/dashboard');
        } else {
            setServerError(result.message || 'Invalid email or password');
            if (result.errors) {
                setErrors(result.errors);
            }
        }
    };

    return (
        <Box
            sx={{
                minHeight: '100vh',
                background: 'linear-gradient(135deg, #232536 0%, #374151 100%)',
                display: 'flex',
                alignItems: 'center',
                py: 4
            }}
        >
            <Container maxWidth="sm">
                <Paper
                    elevation={3}
                    sx={{
                        p: 4,
                        borderRadius: 2,
                        backgroundColor: 'white'
                    }}
                >
                    <Typography
                        variant="h4"
                        component="h1"
                        gutterBottom
                        sx={{
                            fontWeight: 600,
                            color: '#232536',
                            textAlign: 'center',
                            mb: 1
                        }}
                    >
                        Welcome Back
                    </Typography>

                    <Typography
                        variant="body2"
                        sx={{
                            textAlign: 'center',
                            color: '#4b5563',
                            mb: 4
                        }}
                    >
                        Sign in to continue your learning journey
                    </Typography>

                    {serverError && (
                        <Alert severity="error" sx={{ mb: 3 }}>
                            {serverError}
                        </Alert>
                    )}

                    <form onSubmit={handleSubmit}>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                            <StyledTextField
                                fullWidth
                                label="Email"
                                name="email"
                                type="email"
                                value={formData.email}
                                onChange={handleChange}
                                error={!!errors.email}
                                helperText={errors.email}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <Email sx={{ color: '#232536' }} />
                                        </InputAdornment>
                                    ),
                                }}
                            />

                            <StyledTextField
                                fullWidth
                                label="Password"
                                name="password"
                                type={showPassword ? 'text' : 'password'}
                                value={formData.password}
                                onChange={handleChange}
                                error={!!errors.password}
                                helperText={errors.password}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <Lock sx={{ color: '#232536' }} />
                                        </InputAdornment>
                                    ),
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            <IconButton
                                                onClick={() => setShowPassword(!showPassword)}
                                                edge="end"
                                            >
                                                {showPassword ? <VisibilityOff /> : <Visibility />}
                                            </IconButton>
                                        </InputAdornment>
                                    ),
                                }}
                            />

                            <StyledButton
                                type="submit"
                                fullWidth
                                variant="contained"
                                size="large"
                                disabled={loading}
                                sx={{ mt: 2 }}
                            >
                                {loading ? 'Signing in...' : 'Sign In'}
                            </StyledButton>

                            <Typography variant="body2" sx={{ textAlign: 'center', mt: 2 }}>
                                Don't have an account?{' '}
                                <Link
                                    component={RouterLink}
                                    to="/register"
                                    sx={{
                                        color: '#232536',
                                        fontWeight: 600,
                                        textDecoration: 'underline',
                                        textDecorationColor: '#ffda1b',
                                        '&:hover': {
                                            color: '#ffda1b',
                                        },
                                    }}
                                >
                                    Register
                                </Link>
                            </Typography>


                        </Box>
                    </form>
                </Paper>
            </Container>
        </Box>
    );
};

export default Login;
