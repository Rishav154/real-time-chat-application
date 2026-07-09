import React, { useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Button, Box, Typography, Alert,
} from '@mui/material';
import TagRoundedIcon from '@mui/icons-material/TagRounded';
import API from '../services/api';

const CreateRoomModal = ({ open, onClose, onRoomCreated }) => {
  const [roomName, setRoomName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!roomName.trim()) return;
    setLoading(true); setError(null);
    try {
      const response = await API.post('/rooms', { name: roomName.trim(), type: 'group' });
      onRoomCreated(response.data);
      setRoomName('');
      onClose();
    } catch (err) { setError(err.response?.data?.message || 'Failed to create room.'); }
    finally { setLoading(false); }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <form onSubmit={handleSubmit}>
        <DialogTitle sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1.2, pb: 1 }}>
          <Box
            sx={{
              width: 36, height: 36, borderRadius: '10px',
              background: (theme) => `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <TagRoundedIcon sx={{ color: '#ffffff', fontSize: 18 }} />
          </Box>
          <Typography component="span" color="text.primary" fontWeight={800}>Create Channel</Typography>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            {error && <Alert severity="error" sx={{ borderRadius: 2 }}>{error}</Alert>}
            <Typography variant="body2" color="text.secondary">
              Channels are public spaces where your team can communicate and collaborate in real-time.
            </Typography>
            <TextField autoFocus label="Channel name" type="text" fullWidth value={roomName} onChange={(e) => setRoomName(e.target.value)} disabled={loading} placeholder="e.g. design-team, project-alpha" />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, gap: 1 }}>
          <Button onClick={onClose} disabled={loading} sx={{ color: 'text.secondary' }}>Cancel</Button>
          <Button type="submit" variant="contained" color="primary" disabled={!roomName.trim() || loading}>
            {loading ? 'Creating...' : 'Create Channel'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default CreateRoomModal;
