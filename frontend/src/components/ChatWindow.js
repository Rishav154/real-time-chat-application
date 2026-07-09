import React, { useState, useEffect, useRef } from 'react';
import { Box, Typography, Avatar, CircularProgress, Alert, IconButton, Tooltip } from '@mui/material';
import TagRoundedIcon from '@mui/icons-material/TagRounded';
import PhoneRoundedIcon from '@mui/icons-material/PhoneRounded';
import VideocamRoundedIcon from '@mui/icons-material/VideocamRounded';
import MoreVertRoundedIcon from '@mui/icons-material/MoreVertRounded';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';

import API from '../services/api';
import { useSocket } from '../hooks/useSocket';
import { useAuth } from '../hooks/useAuth';
import MessageBubble from './MessageBubble';
import MessageInput from './MessageInput';
import TypingIndicator from './TypingIndicator';

const ChatWindow = ({ room, onBack }) => {
  const { user: currentUser } = useAuth();
  const { socket, onlineUsers } = useSocket();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [typingUsers, setTypingUsers] = useState([]);
  const messagesEndRef = useRef(null);

  const isDm = room.type === 'dm';
  let displayName = room.name;
  let isOnline = false;
  let recipientId = null;
  let initials = '#';

  if (isDm) {
    const otherMember = room.members.find((m) => m._id !== currentUser?._id);
    displayName = otherMember ? otherMember.username : 'Direct Message';
    isOnline = otherMember ? onlineUsers.some((u) => u._id === otherMember._id) : false;
    recipientId = otherMember?._id;
    initials = displayName.substring(0, 2).toUpperCase();
  }

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });

  useEffect(() => {
    const fetchMessages = async () => {
      setLoading(true); setError(null);
      try {
        const response = await API.get(`/messages/${room._id}`);
        setMessages(response.data);
      } catch (err) { setError(err.response?.data?.message || 'Failed to load messages.'); }
      finally { setLoading(false); }
    };
    fetchMessages();
    if (!socket) return;
    const onConnect = () => socket.emit('joinRoom', room._id);
    socket.on('connect', onConnect);
    socket.emit('joinRoom', room._id);

    const handleNewMessage = (newMessage) => {
      if (newMessage.room === room._id) setMessages((prev) => [...prev, newMessage]);
    };
    socket.on('chatMessage', handleNewMessage);
    socket.on('privateMessage', handleNewMessage);
    socket.on('typing', ({ roomId, username }) => {
      if (roomId === room._id) setTypingUsers((prev) => prev.includes(username) ? prev : [...prev, username]);
    });
    socket.on('stopTyping', ({ roomId, username }) => {
      if (roomId === room._id) setTypingUsers((prev) => prev.filter((n) => n !== username));
    });

    return () => {
      socket.emit('leaveRoom', room._id);
      socket.off('connect', onConnect);
      socket.off('chatMessage', handleNewMessage);
      socket.off('privateMessage', handleNewMessage);
      socket.off('typing'); socket.off('stopTyping');
      setTypingUsers([]);
    };
  }, [room._id, socket]);

  useEffect(() => { scrollToBottom(); }, [messages, typingUsers]);

  const handleSendMessage = (text, type = 'text', imageUrl = '') => {
    if (!socket) return;
    if (isDm) socket.emit('privateMessage', { recipientId, roomId: room._id, text, type, imageUrl });
    else socket.emit('chatMessage', { roomId: room._id, text, type, imageUrl });
  };

  return (
    <Box sx={{ flexGrow: 1, height: '100%', display: 'flex', flexDirection: 'column', bgcolor: 'background.default', position: 'relative' }}>
      {/* Glassmorphic Header */}
      <Box
        sx={{
          px: 3, py: 1.5,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          background: (theme) => theme.palette.mode === 'dark' ? 'rgba(17, 24, 39, 0.7)' : 'rgba(255, 255, 255, 0.7)',
          backdropFilter: 'blur(24px)',
          borderBottom: '1px solid',
          borderColor: 'divider',
          zIndex: 10,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <IconButton 
            onClick={onBack} 
            sx={{ display: { xs: 'flex', md: 'none' }, mr: -0.5, color: 'text.secondary', p: 1 }}
          >
            <ArrowBackRoundedIcon sx={{ fontSize: 22 }} />
          </IconButton>
          <Avatar
            sx={{
              width: 40, height: 40,
              fontSize: isDm ? '0.75rem' : '1rem',
              fontWeight: 800,
              background: (theme) => isDm
                ? (isOnline 
                  ? `linear-gradient(135deg, ${theme.palette.secondary.main}, ${theme.palette.secondary.light})` 
                  : (theme.palette.mode === 'dark' 
                      ? 'linear-gradient(135deg, #1f2937, #111827)' 
                      : 'linear-gradient(135deg, #e2e8f0, #cbd5e1)'))
                : `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
              color: isDm && !isOnline ? 'text.secondary' : '#ffffff',
              boxShadow: (theme) => theme.palette.mode === 'dark' ? '0 4px 12px rgba(0,0,0,0.2)' : '0 4px 12px rgba(0,0,0,0.05)',
            }}
          >
            {isDm ? initials : <TagRoundedIcon sx={{ fontSize: 20 }} />}
          </Avatar>
          <Box>
            <Typography variant="subtitle1" fontWeight={700} color="text.primary" sx={{ fontSize: '0.95rem' }}>
              {displayName}
            </Typography>
            <Typography variant="caption" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary', fontSize: '0.68rem' }}>
              {isDm ? (
                <>
                  <Box sx={{ width: 6, height: 6, bgcolor: isOnline ? 'success.main' : 'text.secondary', borderRadius: '50%', boxShadow: isOnline ? (theme) => `0 0 6px ${theme.palette.success.main}` : 'none' }} />
                  {isOnline ? 'Online now' : 'Offline'}
                </>
              ) : `${room.members.length} members`}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          {[PhoneRoundedIcon, VideocamRoundedIcon, MoreVertRoundedIcon].map((Icon, idx) => (
            <Tooltip key={idx} title={['Voice call', 'Video call', 'More'][idx]} arrow>
              <IconButton size="small" sx={{ color: 'text.secondary', borderRadius: '10px', '&:hover': { color: 'primary.main', bgcolor: 'action.hover' } }}>
                <Icon sx={{ fontSize: 18 }} />
              </IconButton>
            </Tooltip>
          ))}
        </Box>
      </Box>

      {/* Messages Area */}
      <Box
        sx={{
          flexGrow: 1, overflowY: 'auto',
          px: { xs: 2, sm: 3 }, py: 3,
          display: 'flex', flexDirection: 'column',
          backgroundImage: (theme) => theme.palette.mode === 'dark' ? `
            radial-gradient(ellipse at 0% 0%, rgba(129, 140, 248, 0.03) 0%, transparent 50%),
            radial-gradient(ellipse at 100% 100%, rgba(45, 212, 191, 0.02) 0%, transparent 50%)
          ` : `
            radial-gradient(ellipse at 0% 0%, rgba(79, 70, 229, 0.02) 0%, transparent 50%),
            radial-gradient(ellipse at 100% 100%, rgba(13, 148, 136, 0.01) 0%, transparent 50%)
          `,
        }}
      >
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
            <CircularProgress size={32} sx={{ color: 'primary.main' }} />
          </Box>
        ) : error ? (
          <Alert severity="error" sx={{ borderRadius: 2 }}>{error}</Alert>
        ) : messages.length === 0 ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100%', gap: 1.5 }}>
            <Box sx={{ fontSize: 40 }}>✨</Box>
            <Typography variant="subtitle1" fontWeight={800} color="text.primary">Start the conversation</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 280, textAlign: 'center' }}>
              Send a message to begin chatting in <strong>{displayName}</strong>
            </Typography>
          </Box>
        ) : (
          messages.map((msg, index) => {
            const isCurrentUser = msg.sender._id === currentUser?._id;
            const showSenderName = !isDm && (index === 0 || messages[index - 1].sender._id !== msg.sender._id);
            return <MessageBubble key={msg._id} message={msg} isCurrentUser={isCurrentUser} showSenderName={showSenderName} />;
          })
        )}
        <div ref={messagesEndRef} />
      </Box>

      <TypingIndicator typingUsers={typingUsers} />
      <MessageInput roomId={room._id} onSendMessage={handleSendMessage} isDm={isDm} />
    </Box>
  );
};

export default ChatWindow;
