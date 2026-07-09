import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Tabs, Tab, Button, TextField, InputAdornment,
  List, ListItemButton, ListItemAvatar, Avatar, ListItemText,
  IconButton, Dialog, DialogTitle, DialogContent, DialogActions,
  FormControlLabel, Switch,
} from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import ChatRoundedIcon from '@mui/icons-material/ChatRounded';
import PeopleAltRoundedIcon from '@mui/icons-material/PeopleAltRounded';
import SettingsRoundedIcon from '@mui/icons-material/SettingsRounded';
import VolumeUpRoundedIcon from '@mui/icons-material/VolumeUpRounded';
import NotificationsRoundedIcon from '@mui/icons-material/NotificationsRounded';
import ExploreRoundedIcon from '@mui/icons-material/ExploreRounded';

import API from '../services/api';
import { useAuth } from '../hooks/useAuth';
import RoomCard from './RoomCard';
import OnlineUsers from './OnlineUsers';
import CreateRoomModal from './CreateRoomModal';
import PublicRooms from './PublicRooms';

const Sidebar = ({ rooms, activeRoomId, onRoomSelect, typingUsers = {}, onRoomCreated }) => {
  const { user: currentUser } = useAuth();
  const [tabValue, setTabValue] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [soundsEnabled, setSoundsEnabled] = useState(true);

  useEffect(() => {
    const searchUsers = async () => {
      if (!searchQuery.trim()) { setSearchResults([]); return; }
      try {
        const response = await API.get(`/users?search=${searchQuery}`);
        setSearchResults(response.data);
      } catch (err) { console.error('Error searching users:', err.message); }
    };
    const t = setTimeout(() => searchUsers(), 400);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const handleStartDm = async (recipientId) => {
    try {
      const response = await API.post('/rooms', { type: 'dm', recipientId });
      onRoomCreated(response.data);
      setSearchQuery('');
      setSearchResults([]);
      onRoomSelect(response.data);
    } catch (err) { console.error('Error starting DM:', err.message); }
  };

  const handleRoomCreated = (newRoom) => { onRoomCreated(newRoom); onRoomSelect(newRoom); };

  return (
    <Box
      sx={{
        width: { xs: '100%', md: 320 }, height: '100%',
        display: { xs: activeRoomId ? 'none' : 'flex', md: 'flex' }, flexDirection: 'column',
        bgcolor: 'background.paper',
        borderRight: '1px solid',
        borderColor: 'divider',
      }}
    >
      {/* Search */}
      <Box sx={{ p: 2, pb: 1.5 }}>
        <TextField
          fullWidth size="small" placeholder="Search people..."
          value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchRoundedIcon sx={{ color: 'text.secondary', fontSize: 18 }} />
              </InputAdornment>
            ),
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: '12px',
              bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)',
              height: 40, fontSize: '0.82rem',
            },
          }}
        />
      </Box>

      {searchQuery.trim() ? (
        <Box sx={{ flexGrow: 1, overflowY: 'auto', px: 2 }}>
          <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1.5 }}>Search Results</Typography>
          {searchResults.length === 0 ? (
            <Typography variant="body2" color="text.secondary" sx={{ p: 3, textAlign: 'center' }}>No users found</Typography>
          ) : (
            <List sx={{ p: 0 }}>
              {searchResults.map((user) => (
                <ListItemButton key={user._id} onClick={() => handleStartDm(user._id)} sx={{ borderRadius: '12px', mb: 0.5, py: 1 }}>
                  <ListItemAvatar sx={{ minWidth: 46 }}>
                    <Avatar sx={{ width: 38, height: 38, fontSize: '0.75rem', fontWeight: 800, background: (theme) => `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.light})`, color: '#ffffff' }}>
                      {user.username.substring(0, 2).toUpperCase()}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={user.username} primaryTypographyProps={{ fontWeight: 700, fontSize: '0.85rem', color: 'text.primary' }}
                    secondary={user.email} secondaryTypographyProps={{ fontSize: '0.7rem', color: 'text.secondary' }}
                  />
                </ListItemButton>
              ))}
            </List>
          )}
        </Box>
      ) : (
        <>
          <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} variant="fullWidth" sx={{ borderBottom: '1px solid', borderColor: 'divider', minHeight: 42 }}>
            <Tab icon={<ChatRoundedIcon sx={{ fontSize: 16 }} />} iconPosition="start" label="Chats" />
            <Tab icon={<PeopleAltRoundedIcon sx={{ fontSize: 16 }} />} iconPosition="start" label="Online" />
            <Tab icon={<ExploreRoundedIcon sx={{ fontSize: 16 }} />} iconPosition="start" label="Explore" />
          </Tabs>

          <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 1.5 }}>
            {tabValue === 0 ? (
              <List sx={{ p: 0 }}>
                {rooms.length === 0 ? (
                  <Box sx={{ p: 4, textAlign: 'center' }}>
                    <Typography sx={{ fontSize: 32, mb: 1 }}>💬</Typography>
                    <Typography variant="body2" color="text.secondary" fontWeight={600}>No conversations yet</Typography>
                    <Typography variant="caption" color="text.secondary">Search users or create a channel</Typography>
                  </Box>
                ) : (
                  rooms.map((room) => (
                    <RoomCard key={room._id} room={room} active={room._id === activeRoomId} onClick={() => onRoomSelect(room)} typingUsers={typingUsers[room._id] || []} />
                  ))
                )}
              </List>
            ) : tabValue === 1 ? (
              <OnlineUsers onStartDm={handleStartDm} />
            ) : (
              <PublicRooms
                onRoomJoined={(joinedRoom) => {
                  onRoomCreated(joinedRoom);
                  onRoomSelect(joinedRoom);
                  setTabValue(0);
                }}
              />
            )}
          </Box>
        </>
      )}

      {/* New channel button */}
      <Box sx={{ px: 2, pb: 1 }}>
        <Button fullWidth variant="contained" color="primary" startIcon={<AddRoundedIcon />} onClick={() => setCreateModalOpen(true)} sx={{ py: 1, borderRadius: '12px' }}>
          New Channel
        </Button>
      </Box>

      {/* Profile Card */}
      <Box
        sx={{
          p: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          borderTop: '1px solid', borderColor: 'divider', bgcolor: 'background.default',
        }}
      >
        {currentUser && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2, minWidth: 0 }}>
            <Avatar
              sx={{
                width: 36, height: 36, fontSize: '0.7rem', fontWeight: 800,
                background: (theme) => `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.light})`,
                color: '#ffffff', border: (theme) => `2px solid ${theme.palette.primary.main}40`,
              }}
            >
              {currentUser.username.substring(0, 2).toUpperCase()}
            </Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="body2" fontWeight={700} color="text.primary" noWrap sx={{ fontSize: '0.82rem' }}>
                {currentUser.username}
              </Typography>
              <Typography variant="caption" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'success.main', fontSize: '0.62rem', fontWeight: 700 }}>
                <Box sx={{ width: 6, height: 6, bgcolor: 'success.main', borderRadius: '50%', boxShadow: '0 0 6px rgba(16, 185, 129, 0.5)' }} />
                Online
              </Typography>
            </Box>
          </Box>
        )}
        <IconButton
          size="small" onClick={() => setSettingsOpen(true)}
          sx={{
            color: 'text.secondary', borderRadius: '10px',
            '&:hover': { color: 'primary.main', bgcolor: 'action.hover', transform: 'rotate(60deg)' },
            transition: 'all 0.3s ease',
          }}
        >
          <SettingsRoundedIcon sx={{ fontSize: 18 }} />
        </IconButton>
      </Box>

      {/* Settings Dialog */}
      <Dialog open={settingsOpen} onClose={() => setSettingsOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1.2 }}>
          <SettingsRoundedIcon sx={{ color: 'primary.main' }} />
          Settings
        </DialogTitle>
        <DialogContent dividers>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, py: 1 }}>
            {currentUser && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 2, bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.02)' : 'rgba(0, 0, 0, 0.015)', borderRadius: '14px', border: '1px solid', borderColor: 'divider' }}>
                <Avatar sx={{ width: 48, height: 48, fontSize: '1rem', fontWeight: 800, background: (theme) => `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.light})`, color: '#ffffff' }}>
                  {currentUser.username.substring(0, 2).toUpperCase()}
                </Avatar>
                <Box>
                  <Typography variant="subtitle1" fontWeight={800} color="text.primary">{currentUser.username}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem' }}>{currentUser.email}</Typography>
                </Box>
              </Box>
            )}

            <Typography variant="subtitle2" color="text.secondary">Preferences</Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              <FormControlLabel
                control={<Switch checked={notificationsEnabled} onChange={(e) => setNotificationsEnabled(e.target.checked)} />}
                label={<Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><NotificationsRoundedIcon sx={{ fontSize: 18, color: 'text.secondary' }} /><Typography variant="body2" color="text.primary">Notifications</Typography></Box>}
              />
              <FormControlLabel
                control={<Switch checked={soundsEnabled} onChange={(e) => setSoundsEnabled(e.target.checked)} />}
                label={<Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><VolumeUpRoundedIcon sx={{ fontSize: 18, color: 'text.secondary' }} /><Typography variant="body2" color="text.primary">Sound Effects</Typography></Box>}
              />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setSettingsOpen(false)} variant="contained" color="primary">Done</Button>
        </DialogActions>
      </Dialog>

      <CreateRoomModal open={createModalOpen} onClose={() => setCreateModalOpen(false)} onRoomCreated={handleRoomCreated} />
    </Box>
  );
};

export default Sidebar;
