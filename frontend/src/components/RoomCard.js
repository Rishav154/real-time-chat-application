import React from 'react';
import { ListItemAvatar, Avatar, ListItemText, ListItemButton, Badge, Box, Typography } from '@mui/material';
import TagRoundedIcon from '@mui/icons-material/TagRounded';
import { useAuth } from '../hooks/useAuth';
import { useSocket } from '../hooks/useSocket';

const RoomCard = ({ room, active, onClick, typingUsers = [] }) => {
  const { user } = useAuth();
  const { onlineUsers } = useSocket();

  let displayName = room.name;
  const isDm = room.type === 'dm';
  let isOnline = false;
  let initials = '#';

  if (isDm) {
    const otherMember = room.members.find((m) => m._id !== user?._id);
    displayName = otherMember ? otherMember.username : 'Direct Message';
    isOnline = otherMember ? onlineUsers.some((u) => u._id === otherMember._id) : false;
    initials = displayName.substring(0, 2).toUpperCase();
  }

  const isSomeoneTyping = typingUsers.length > 0;
  const unreadCount = room.unreadCount || 0;

  return (
    <ListItemButton
      selected={active}
      onClick={onClick}
      sx={{
        borderRadius: '12px',
        mb: 0.5,
        py: 1,
        px: 1.5,
        position: 'relative',
        overflow: 'hidden',
        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
        bgcolor: active 
          ? ((theme) => theme.palette.mode === 'dark' ? 'rgba(129, 140, 248, 0.12)' : 'rgba(79, 70, 229, 0.08)') 
          : 'transparent',
        border: '1px solid',
        borderColor: active 
          ? ((theme) => theme.palette.mode === 'dark' ? 'rgba(129, 140, 248, 0.2)' : 'rgba(79, 70, 229, 0.15)') 
          : 'transparent',
        '&.Mui-selected': {
          bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(129, 140, 248, 0.12)' : 'rgba(79, 70, 229, 0.08)',
          '&:hover': { bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(129, 140, 248, 0.18)' : 'rgba(79, 70, 229, 0.12)' },
        },
        '&:hover': {
          bgcolor: active 
            ? ((theme) => theme.palette.mode === 'dark' ? 'rgba(129, 140, 248, 0.18)' : 'rgba(79, 70, 229, 0.12)') 
            : 'action.hover',
        },
      }}
    >
      {/* Active indicator bar */}
      {active && (
        <Box
          sx={{
            position: 'absolute',
            left: 0,
            top: '20%',
            bottom: '20%',
            width: 3,
            borderRadius: '0 6px 6px 0',
            background: (theme) => `linear-gradient(180deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
          }}
        />
      )}

      <ListItemAvatar sx={{ minWidth: 46 }}>
        {isDm ? (
          <Badge
            overlap="circular"
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            variant="dot"
            invisible={!isOnline}
            sx={{
              '& .MuiBadge-badge': {
                width: 10,
                height: 10,
                borderRadius: '50%',
                bgcolor: 'success.main',
                border: (theme) => `2px solid ${theme.palette.background.paper}`,
                boxShadow: (theme) => `0 0 8px ${theme.palette.success.main}`,
              },
            }}
          >
            <Avatar
              sx={{
                width: 38,
                height: 38,
                fontSize: '0.75rem',
                fontWeight: 800,
                background: (theme) => isOnline
                  ? `linear-gradient(135deg, ${theme.palette.secondary.main}, ${theme.palette.secondary.light})`
                  : (theme.palette.mode === 'dark' 
                      ? 'linear-gradient(135deg, #1f2937, #111827)' 
                      : 'linear-gradient(135deg, #e2e8f0, #cbd5e1)'),
                color: isOnline ? '#ffffff' : 'text.secondary',
              }}
            >
              {initials}
            </Avatar>
          </Badge>
        ) : (
          <Avatar
            sx={{
              width: 38,
              height: 38,
              background: (theme) => `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
              boxShadow: (theme) => `0 4px 12px ${theme.palette.mode === 'dark' ? 'rgba(129, 140, 248, 0.2)' : 'rgba(79, 70, 229, 0.15)'}`,
              color: '#ffffff',
            }}
          >
            <TagRoundedIcon sx={{ fontSize: 18 }} />
          </Avatar>
        )}
      </ListItemAvatar>

      <ListItemText
        primary={displayName}
        primaryTypographyProps={{
          fontWeight: active ? 700 : 600,
          color: 'text.primary',
          noWrap: true,
          fontSize: '0.85rem',
        }}
        secondary={
          isSomeoneTyping ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6, mt: 0.3 }}>
              <Box sx={{ display: 'flex', gap: '2px' }}>
                {[0, 1, 2].map((i) => (
                  <Box
                    key={i}
                    sx={{
                      width: 4, height: 4, borderRadius: '50%', bgcolor: 'secondary.main',
                      animation: 'typeDot 1.2s infinite ease-in-out',
                      animationDelay: `${i * 0.15}s`,
                      '@keyframes typeDot': {
                        '0%, 60%, 100%': { transform: 'scale(0.6)', opacity: 0.4 },
                        '30%': { transform: 'scale(1)', opacity: 1 },
                      },
                    }}
                  />
                ))}
              </Box>
              <Typography variant="caption" sx={{ color: 'secondary.main', fontWeight: 600, fontSize: '0.65rem' }}>
                typing...
              </Typography>
            </Box>
          ) : (
            isDm ? 'Direct message' : 'Group channel'
          )
        }
        secondaryTypographyProps={{ noWrap: true, fontSize: '0.68rem', color: 'text.secondary' }}
      />

      {unreadCount > 0 && (
        <Box
          sx={{
            minWidth: 20,
            height: 20,
            borderRadius: 10,
            background: (theme) => `linear-gradient(135deg, ${theme.palette.secondary.main}, ${theme.palette.secondary.dark})`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            px: 0.6,
            boxShadow: (theme) => `0 2px 8px ${theme.palette.mode === 'dark' ? 'rgba(45, 212, 191, 0.25)' : 'rgba(13, 148, 136, 0.2)'}`,
          }}
        >
          <Typography sx={{ color: '#ffffff', fontSize: '0.6rem', fontWeight: 800 }}>
            {unreadCount > 99 ? '99+' : unreadCount}
          </Typography>
        </Box>
      )}
    </ListItemButton>
  );
};

export default RoomCard;
