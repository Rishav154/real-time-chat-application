import React from 'react';
import { Box, Typography, Paper, Avatar } from '@mui/material';
import DoneAllRoundedIcon from '@mui/icons-material/DoneAllRounded';
import API from '../services/api';

const MessageBubble = ({ message, isCurrentUser, showSenderName }) => {
  const { sender, text, createdAt, type, imageUrl } = message;

  const formatTime = (isoString) => {
    try {
      return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return '';
    }
  };

  const getAvatarGradient = (name) => {
    const gradients = [
      'linear-gradient(135deg, #4f46e5, #6366f1)',
      'linear-gradient(135deg, #0d9488, #14b8a6)',
      'linear-gradient(135deg, #818cf8, #a5b4fc)',
      'linear-gradient(135deg, #7c3aed, #8b5cf6)',
      'linear-gradient(135deg, #059669, #10b981)',
      'linear-gradient(135deg, #2563eb, #3b82f6)',
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    return gradients[Math.abs(hash) % gradients.length];
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: isCurrentUser ? 'flex-end' : 'flex-start',
        mb: 1.5,
        width: '100%',
        animation: 'msgFadeIn 0.25s ease-out',
        '@keyframes msgFadeIn': {
          from: { opacity: 0, transform: `translateY(8px) translateX(${isCurrentUser ? '8px' : '-8px'})` },
          to: { opacity: 1, transform: 'translateY(0) translateX(0)' },
        },
      }}
    >
      <Box
        sx={{
          display: 'flex',
          gap: 1,
          maxWidth: { xs: '88%', sm: '72%', md: '65%' },
          flexDirection: isCurrentUser ? 'row-reverse' : 'row',
          alignItems: 'flex-end',
        }}
      >
        {!isCurrentUser && showSenderName && (
          <Avatar
            sx={{
              width: 30, height: 30, fontSize: '0.65rem', fontWeight: 800,
              background: getAvatarGradient(sender.username),
              color: '#ffffff', mb: 0.5,
            }}
          >
            {sender.username.substring(0, 2).toUpperCase()}
          </Avatar>
        )}
        {!isCurrentUser && !showSenderName && <Box sx={{ width: 30 }} />}

        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: isCurrentUser ? 'flex-end' : 'flex-start' }}>
          {!isCurrentUser && showSenderName && (
            <Typography variant="caption" sx={{ color: 'secondary.main', ml: 0.5, mb: 0.4, fontWeight: 700, fontSize: '0.65rem' }}>
              {sender.username}
            </Typography>
          )}

          <Paper
            elevation={0}
            sx={{
              py: 1.2,
              px: 1.8,
              borderRadius: isCurrentUser ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
              background: isCurrentUser
                ? ((theme) => theme.palette.mode === 'dark' 
                  ? 'linear-gradient(135deg, #818cf8 0%, #4f46e5 100%)' 
                  : 'linear-gradient(135deg, #4f46e5 0%, #3730a3 100%)')
                : ((theme) => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)'),
              color: isCurrentUser ? '#ffffff' : 'text.primary',
              border: isCurrentUser ? 'none' : '1px solid',
              borderColor: isCurrentUser ? 'transparent' : 'divider',
              boxShadow: isCurrentUser
                ? ((theme) => `0 4px 16px ${theme.palette.mode === 'dark' ? 'rgba(129, 140, 248, 0.25)' : 'rgba(79, 70, 229, 0.2)'}`)
                : ((theme) => theme.palette.mode === 'dark' ? '0 2px 8px rgba(0, 0, 0, 0.2)' : '0 2px 8px rgba(0, 0, 0, 0.03)'),
              wordBreak: 'break-word',
              transition: 'transform 0.15s ease',
              '&:hover': { transform: 'scale(1.01)' },
            }}
          >
            {type === 'image' && imageUrl ? (
              <Box 
                component="img" 
                src={imageUrl.startsWith('http') ? imageUrl : `${API.defaults.baseURL.replace('/api', '')}${imageUrl}`}
                alt="Attachment" 
                sx={{ 
                  maxWidth: '100%', 
                  maxHeight: 280, 
                  borderRadius: '10px', 
                  display: 'block', 
                  objectFit: 'cover' 
                }} 
              />
            ) : (
              <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.55, fontSize: '0.875rem' }}>
                {text}
              </Typography>
            )}
          </Paper>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4, mt: 0.4, px: 0.5 }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.6rem' }}>
              {formatTime(createdAt)}
            </Typography>
            {isCurrentUser && (
              <DoneAllRoundedIcon sx={{ color: 'secondary.main', fontSize: 13 }} />
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default MessageBubble;
