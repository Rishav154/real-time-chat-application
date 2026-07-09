import React, { useState, useEffect } from 'react';
import { List, ListItem, ListItemAvatar, Avatar, ListItemText, Button, Typography, Box, CircularProgress } from '@mui/material';
import TagRoundedIcon from '@mui/icons-material/TagRounded';
import API from '../services/api';

const PublicRooms = ({ onRoomJoined }) => {
  const [publicRooms, setPublicRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [joiningId, setJoiningId] = useState(null);

  const fetchPublicRooms = async () => {
    try {
      const response = await API.get('/rooms/public');
      setPublicRooms(response.data);
    } catch (err) {
      console.error('Error fetching public rooms:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPublicRooms();
  }, []);

  const handleJoin = async (roomId) => {
    setJoiningId(roomId);
    try {
      const response = await API.post(`/rooms/${roomId}/join`);
      onRoomJoined(response.data);
    } catch (err) {
      console.error('Error joining room:', err.message);
    } finally {
      setJoiningId(null);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 6 }}>
        <CircularProgress size={28} />
      </Box>
    );
  }

  if (publicRooms.length === 0) {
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
          <Typography sx={{ fontSize: 24 }}>✨</Typography>
        </Box>
        <Typography variant="body2" color="text.secondary" fontWeight={600}>
          All channels joined
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
          You have joined all available public channels, or none exist yet.
        </Typography>
      </Box>
    );
  }

  return (
    <List sx={{ p: 0 }}>
      {publicRooms.map((room) => (
        <ListItem
          key={room._id}
          secondaryAction={
            <Button
              variant="contained"
              size="small"
              color="primary"
              disabled={joiningId === room._id}
              onClick={() => handleJoin(room._id)}
              sx={{
                borderRadius: '8px',
                textTransform: 'none',
                fontWeight: 700,
                fontSize: '0.75rem',
                py: 0.5,
                px: 1.8,
              }}
            >
              {joiningId === room._id ? 'Joining...' : 'Join'}
            </Button>
          }
          sx={{
            borderRadius: '12px',
            mb: 0.5,
            py: 1.2,
            px: 1.5,
            border: '1px solid',
            borderColor: 'divider',
            transition: 'all 0.2s ease',
            '&:hover': { bgcolor: 'action.hover' },
          }}
        >
          <ListItemAvatar sx={{ minWidth: 46 }}>
            <Avatar
              sx={{
                width: 36,
                height: 36,
                background: (theme) => `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
                boxShadow: (theme) => `0 4px 10px ${theme.palette.mode === 'dark' ? 'rgba(129, 140, 248, 0.2)' : 'rgba(79, 70, 229, 0.15)'}`,
                color: '#ffffff',
              }}
            >
              <TagRoundedIcon sx={{ fontSize: 18 }} />
            </Avatar>
          </ListItemAvatar>
          <ListItemText
            primary={room.name}
            primaryTypographyProps={{ fontWeight: 700, color: 'text.primary', fontSize: '0.85rem' }}
            secondary={room.createdBy ? `Created by ${room.createdBy.username}` : 'Public Channel'}
            secondaryTypographyProps={{ color: 'text.secondary', fontSize: '0.68rem' }}
          />
        </ListItem>
      ))}
    </List>
  );
};

export default PublicRooms;
