import React, { useState, useEffect } from 'react';
import { Box, Paper, Typography, Avatar } from '@mui/material';
import BoltRoundedIcon from '@mui/icons-material/BoltRounded';
import TagRoundedIcon from '@mui/icons-material/TagRounded';
import ForumRoundedIcon from '@mui/icons-material/ForumRounded';
import WifiTetheringRoundedIcon from '@mui/icons-material/WifiTetheringRounded';

import API from '../services/api';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import ChatWindow from '../components/ChatWindow';
import { useSocket } from '../hooks/useSocket';

const Dashboard = () => {
  const [rooms, setRooms] = useState([]);
  const [activeRoom, setActiveRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const { socket } = useSocket();

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const response = await API.get('/rooms');
        setRooms(response.data);
      } catch (err) { console.error('Error fetching rooms:', err.message); }
      finally { setLoading(false); }
    };
    fetchRooms();
  }, []);

  useEffect(() => {
    if (!socket) return;
    
    const handleNewMessage = (newMessage) => {
      setRooms((prevRooms) => {
        return prevRooms.map((room) => {
          if (room._id === newMessage.room) {
            // If it's the active room, we don't increment unread count
            if (activeRoom && activeRoom._id === room._id) {
              return room;
            }
            return { ...room, unreadCount: (room.unreadCount || 0) + 1 };
          }
          return room;
        });
      });
    };

    socket.on('chatMessage', handleNewMessage);
    socket.on('privateMessage', handleNewMessage);

    return () => {
      socket.off('chatMessage', handleNewMessage);
      socket.off('privateMessage', handleNewMessage);
    };
  }, [socket, activeRoom]);

  const handleRoomSelect = (room) => {
    setActiveRoom(room);
    setRooms((prevRooms) =>
      prevRooms.map((r) =>
        r._id === room._id ? { ...r, unreadCount: 0 } : r
      )
    );
  };

  const handleRoomCreated = (newRoom) => {
    setRooms((prev) => {
      if (prev.some((r) => r._id === newRoom._id)) return prev;
      return [newRoom, ...prev];
    });
  };

  const features = [
    {
      icon: <TagRoundedIcon sx={{ fontSize: 18 }} />,
      gradient: 'linear-gradient(135deg, #4f46e5, #6366f1)',
      shadow: 'rgba(79, 70, 229, 0.2)',
      title: 'Channels',
      desc: 'Create group channels for team discussions',
    },
    {
      icon: <ForumRoundedIcon sx={{ fontSize: 18 }} />,
      gradient: 'linear-gradient(135deg, #0d9488, #14b8a6)',
      shadow: 'rgba(13, 148, 136, 0.2)',
      title: 'Direct Messages',
      desc: 'Search users to start private conversations',
    },
    {
      icon: <WifiTetheringRoundedIcon sx={{ fontSize: 18 }} />,
      gradient: 'linear-gradient(135deg, #818cf8, #a5b4fc)',
      shadow: 'rgba(129, 140, 248, 0.2)',
      title: 'Real-Time',
      desc: 'Live typing indicators and online presence',
    },
  ];

  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden', bgcolor: 'background.default' }}>
      <Navbar />

      <Box sx={{ flexGrow: 1, display: 'flex', overflow: 'hidden' }}>
        <Sidebar rooms={rooms} activeRoomId={activeRoom?._id} onRoomSelect={handleRoomSelect} onRoomCreated={handleRoomCreated} loading={loading} />

        <Box sx={{ flexGrow: 1, height: '100%', display: { xs: activeRoom ? 'flex' : 'none', md: 'flex' }, overflow: 'hidden' }}>
          {activeRoom ? (
            <ChatWindow room={activeRoom} key={activeRoom._id} onBack={() => setActiveRoom(null)} />
          ) : (
            <Box
              sx={{
                flexGrow: 1,
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                bgcolor: 'background.default', p: 4,
                backgroundImage: (theme) => theme.palette.mode === 'dark' ? `
                  radial-gradient(ellipse at 50% 40%, rgba(129, 140, 248, 0.04) 0%, transparent 55%),
                  radial-gradient(ellipse at 30% 80%, rgba(45, 212, 191, 0.02) 0%, transparent 50%)
                ` : `
                  radial-gradient(ellipse at 50% 40%, rgba(79, 70, 229, 0.03) 0%, transparent 55%),
                  radial-gradient(ellipse at 30% 80%, rgba(13, 148, 136, 0.015) 0%, transparent 50%)
                `,
              }}
            >
              <Paper
                elevation={0}
                sx={{
                  p: 5, maxWidth: 480,
                  bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(31, 41, 55, 0.4)' : 'rgba(255, 255, 255, 0.8)',
                  backdropFilter: 'blur(20px)',
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 5,
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
                  boxShadow: (theme) => theme.palette.mode === 'dark' 
                    ? '0 24px 48px rgba(0, 0, 0, 0.3)' 
                    : '0 24px 48px rgba(15, 23, 42, 0.05)',
                }}
              >
                <Box
                  sx={{
                    width: 72, height: 72, borderRadius: '20px',
                    background: (theme) => `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: (theme) => theme.palette.mode === 'dark'
                      ? '0 12px 32px rgba(129, 140, 248, 0.35)'
                      : '0 12px 32px rgba(79, 70, 229, 0.25)',
                  }}
                >
                  <BoltRoundedIcon sx={{ color: '#ffffff', fontSize: 36 }} />
                </Box>

                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h5" fontWeight={800} color="text.primary" sx={{ mb: 0.8 }}>
                    Welcome to ChatPulse
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 340 }}>
                    Select a conversation from the sidebar, or start a new one to begin messaging in real-time.
                  </Typography>
                </Box>

                <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 1.5, mt: 1 }}>
                  {features.map((f, i) => (
                    <Box
                      key={i}
                      sx={{
                        display: 'flex', alignItems: 'center', gap: 1.5,
                        p: 1.5, borderRadius: '12px',
                        bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.02)' : 'rgba(0, 0, 0, 0.015)',
                        border: '1px solid',
                        borderColor: 'divider',
                        transition: 'all 0.2s ease',
                        '&:hover': { 
                          bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.04)' : 'rgba(0, 0, 0, 0.03)',
                          transform: 'translateX(4px)' 
                        },
                      }}
                    >
                      <Avatar sx={{ width: 34, height: 34, background: f.gradient, boxShadow: `0 4px 12px ${f.shadow}`, color: '#ffffff' }}>
                        {f.icon}
                      </Avatar>
                      <Box>
                        <Typography variant="body2" fontWeight={700} color="text.primary" sx={{ fontSize: '0.82rem' }}>{f.title}</Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.68rem' }}>{f.desc}</Typography>
                      </Box>
                    </Box>
                  ))}
                </Box>
              </Paper>
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default Dashboard;
