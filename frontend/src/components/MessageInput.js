import React, { useState, useRef, useEffect } from 'react';
import { Box, TextField, IconButton, Popover, CircularProgress, useTheme } from '@mui/material';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import EmojiEmotionsOutlinedIcon from '@mui/icons-material/EmojiEmotionsOutlined';
import AttachFileRoundedIcon from '@mui/icons-material/AttachFileRounded';
import EmojiPicker from 'emoji-picker-react';
import { useSocket } from '../hooks/useSocket';
import API from '../services/api';

const MessageInput = ({ roomId, onSendMessage, isDm }) => {
  const [text, setText] = useState('');
  const { socket } = useSocket();
  const [localTyping, setLocalTyping] = useState(false);
  const typingTimeoutRef = useRef(null);
  
  const [emojiAnchorEl, setEmojiAnchorEl] = useState(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);
  const theme = useTheme();

  useEffect(() => {
    setText('');
    if (localTyping && socket) {
      socket.emit('stopTyping', { roomId });
      setLocalTyping(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId, socket]);

  const handleTextChange = (e) => {
    setText(e.target.value);
    if (!socket) return;
    if (!localTyping) {
      setLocalTyping(true);
      socket.emit('typing', { roomId });
    }
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('stopTyping', { roomId });
      setLocalTyping(false);
    }, 2000);
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSendMessage(text.trim());
    setText('');
    if (socket) {
      socket.emit('stopTyping', { roomId });
      setLocalTyping(false);
    }
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) handleSend(e);
  };

  const onEmojiClick = (emojiObject) => {
    setText((prev) => prev + emojiObject.emoji);
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const response = await API.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      // response.data will be the image URL string (e.g. /uploads/image-123.jpg)
      onSendMessage('', 'image', response.data);
    } catch (err) {
      console.error('Error uploading image:', err.message);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const hasText = text.trim().length > 0;

  return (
    <Box
      component="form"
      onSubmit={handleSend}
      sx={{
        p: 2,
        bgcolor: 'background.paper',
        borderTop: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Box
        sx={{
          display: 'flex', alignItems: 'flex-end', gap: 1,
          bgcolor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.02)' : 'rgba(0, 0, 0, 0.015)',
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: '16px', px: 1.5, py: 0.5,
          transition: 'all 0.25s ease',
          '&:focus-within': {
            borderColor: 'primary.main',
            boxShadow: `0 0 0 4px ${theme.palette.primary.main}20`,
          },
        }}
      >
        <IconButton size="small" onClick={(e) => setEmojiAnchorEl(e.currentTarget)} sx={{ color: 'text.secondary', '&:hover': { color: 'secondary.main' } }}>
          <EmojiEmotionsOutlinedIcon sx={{ fontSize: 20 }} />
        </IconButton>
        
        <Popover
          open={Boolean(emojiAnchorEl)}
          anchorEl={emojiAnchorEl}
          onClose={() => setEmojiAnchorEl(null)}
          anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
          transformOrigin={{ vertical: 'bottom', horizontal: 'center' }}
          PaperProps={{ sx: { mb: 1, borderRadius: '12px', boxShadow: '0 8px 32px rgba(0,0,0,0.1)' } }}
        >
          <EmojiPicker onEmojiClick={onEmojiClick} theme={theme.palette.mode} />
        </Popover>

        <input type="file" accept="image/*" ref={fileInputRef} style={{ display: 'none' }} onChange={handleFileChange} />
        
        <IconButton size="small" disabled={uploading} onClick={() => fileInputRef.current?.click()} sx={{ color: 'text.secondary', '&:hover': { color: 'primary.main' } }}>
          {uploading ? <CircularProgress size={20} color="inherit" /> : <AttachFileRoundedIcon sx={{ fontSize: 20 }} />}
        </IconButton>

        <TextField
          fullWidth
          multiline
          maxRows={4}
          variant="standard"
          value={text}
          onChange={handleTextChange}
          onKeyDown={handleKeyDown}
          placeholder={isDm ? 'Type a private message...' : 'Type a message...'}
          InputProps={{
            disableUnderline: true,
            sx: { fontSize: '0.875rem', py: 0.8, color: 'text.primary', '&::placeholder': { color: 'text.secondary' } },
          }}
        />

        <IconButton
          type="submit"
          disabled={!hasText}
          sx={{
            width: 36, height: 36, borderRadius: '12px',
            background: hasText 
              ? `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`
              : 'transparent',
            color: hasText ? '#ffffff' : 'text.secondary',
            boxShadow: hasText 
              ? `0 4px 14px ${theme.palette.mode === 'dark' ? 'rgba(129, 140, 248, 0.3)' : 'rgba(79, 70, 229, 0.25)'}`
              : 'none',
            transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
            transform: hasText ? 'scale(1)' : 'scale(0.9)',
            '&:hover': {
              background: hasText 
                ? `linear-gradient(135deg, ${theme.palette.primary.light}, ${theme.palette.primary.main})`
                : 'transparent',
              transform: hasText ? 'scale(1.05)' : 'scale(0.9)',
            },
          }}
        >
          <SendRoundedIcon sx={{ fontSize: 18 }} />
        </IconButton>
      </Box>
    </Box>
  );
};

export default MessageInput;
