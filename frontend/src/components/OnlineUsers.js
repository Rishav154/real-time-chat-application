import React from 'react';
import { List, ListItemButton, ListItemAvatar, Avatar, ListItemText, Badge, Typography, Box } from '@mui/material';
import { useSocket } from '../hooks/useSocket';
import { useAuth } from '../hooks/useAuth';

const OnlineUsers = ({ onStartDm }) => {
  const { onlineUsers } = useSocket();
  const { user: currentUser } = useAuth();

  const others = onlineUsers.filter((u) => u._id !== currentUser?._id);

  if (others.length === 0) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Box
          sx={{
            width: 48, height: 48, borderRadius: '14px',
            bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            mx: 'auto', mb: 2,
          }}
        >
          <Typography sx={{ fontSize: 24 }}>👋</Typography>
        </Box>
        <Typography variant="body2" color="text.secondary" fontWeight={600}>
          No one else is online yet
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
          Invite friends to start chatting
        </Typography>
      </Box>
    );
  }

  return (
    <List sx={{ p: 0 }}>
      {others.map((user) => (
        <ListItemButton
          key={user._id}
          onClick={() => onStartDm(user._id)}
          sx={{
            borderRadius: '12px', mb: 0.5, py: 1,
            transition: 'all 0.2s ease',
            '&:hover': { bgcolor: 'action.hover', transform: 'translateX(2px)' },
          }}
        >
          <ListItemAvatar sx={{ minWidth: 46 }}>
            <Badge
              overlap="circular"
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              variant="dot"
              sx={{
                '& .MuiBadge-badge': {
                  width: 10, height: 10, borderRadius: '50%',
                  bgcolor: 'success.main', 
                  border: (theme) => `2px solid ${theme.palette.background.paper}`,
                  boxShadow: (theme) => `0 0 8px ${theme.palette.success.main}`,
                },
              }}
            >
              <Avatar
                sx={{
                  width: 38, height: 38, fontSize: '0.75rem', fontWeight: 800,
                  background: (theme) => `linear-gradient(135deg, ${theme.palette.secondary.main}, ${theme.palette.secondary.light})`,
                  color: '#ffffff',
                }}
              >
                {user.username.substring(0, 2).toUpperCase()}
              </Avatar>
            </Badge>
          </ListItemAvatar>
          <ListItemText
            primary={user.username}
            primaryTypographyProps={{ fontWeight: 700, color: 'text.primary', fontSize: '0.85rem' }}
            secondary="Online — tap to message"
            secondaryTypographyProps={{ color: 'success.main', fontSize: '0.65rem', fontWeight: 600 }}
          />
        </ListItemButton>
      ))}
    </List>
  );
};

export default OnlineUsers;
