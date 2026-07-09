import React, { useState, useEffect } from 'react';
import { Box, Paper, Typography, TextField, Button, Alert, CircularProgress, Link, InputAdornment, IconButton } from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import BoltRoundedIcon from '@mui/icons-material/BoltRounded';
import { useAuth } from '../hooks/useAuth';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { login, loginAsGuest, user, loading, error, setError } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) navigate('/');
    setError(null);
  }, [user, navigate, setError]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username || !password) return;
    const success = await login(username, password);
    if (success) navigate('/');
  };

  const handleGuestLogin = async () => {
    const success = await loginAsGuest();
    if (success) navigate('/');
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        bgcolor: 'background.default',
        backgroundImage: (theme) => theme.palette.mode === 'dark' ? `
          radial-gradient(ellipse at 20% 50%, rgba(129, 140, 248, 0.08) 0%, transparent 50%),
          radial-gradient(ellipse at 80% 20%, rgba(45, 212, 191, 0.05) 0%, transparent 50%)
        ` : `
          radial-gradient(ellipse at 20% 50%, rgba(79, 70, 229, 0.05) 0%, transparent 50%),
          radial-gradient(ellipse at 80% 20%, rgba(13, 148, 136, 0.03) 0%, transparent 50%)
        `,
        p: 2,
      }}
    >
      <Paper
        elevation={0}
        sx={{
          p: 5, width: '100%', maxWidth: 420,
          bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(17, 24, 39, 0.6)' : 'rgba(255, 255, 255, 0.8)',
          backdropFilter: 'blur(24px)',
          border: '1px solid',
          borderColor: 'divider',
          textAlign: 'center', borderRadius: 4,
          boxShadow: (theme) => theme.palette.mode === 'dark' 
            ? '0 20px 40px rgba(0, 0, 0, 0.3)' 
            : '0 20px 40px rgba(15, 23, 42, 0.05)',
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
          <Box
            sx={{
              width: 56, height: 56, borderRadius: '16px',
              background: (theme) => `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: (theme) => theme.palette.mode === 'dark'
                ? '0 8px 24px rgba(129, 140, 248, 0.3)'
                : '0 8px 24px rgba(79, 70, 229, 0.25)',
            }}
          >
            <BoltRoundedIcon sx={{ color: '#ffffff', fontSize: 30 }} />
          </Box>
        </Box>

        <Typography variant="h5" component="h1" sx={{ fontWeight: 800, mb: 0.5, color: 'text.primary' }}>
          Welcome back
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3.5 }}>
          Sign in to your ChatPulse account
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2, textAlign: 'left' }}>{error}</Alert>}

        <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          <TextField label="Username" type="text" fullWidth required value={username} onChange={(e) => setUsername(e.target.value)} disabled={loading} />
          <TextField 
            label="Password" 
            type={showPassword ? 'text' : 'password'} 
            fullWidth 
            required 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            disabled={loading} 
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    aria-label="toggle password visibility"
                    onClick={() => setShowPassword(!showPassword)}
                    edge="end"
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              )
            }}
          />
          <Button type="submit" variant="contained" color="primary" fullWidth size="large" disabled={loading} sx={{ mt: 1, py: 1.4 }}>
            {loading ? <CircularProgress size={22} sx={{ color: '#ffffff' }} /> : 'Sign In'}
          </Button>
          <Button 
            variant="outlined" 
            color="secondary" 
            fullWidth 
            size="large" 
            disabled={loading} 
            onClick={handleGuestLogin}
            sx={{ py: 1.4, mt: -1 }}
          >
            Continue as Guest
          </Button>
        </Box>

        <Typography variant="body2" color="text.secondary" sx={{ mt: 3.5 }}>
          Don't have an account?{' '}
          <Link component={RouterLink} to="/register" sx={{ color: 'secondary.main', textDecoration: 'none', fontWeight: 700, '&:hover': { textDecoration: 'underline' } }}>
            Create one
          </Link>
        </Typography>
      </Paper>
    </Box>
  );
};

export default Login;
