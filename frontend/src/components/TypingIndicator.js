import React from 'react';
import { Box, Typography } from '@mui/material';

const TypingIndicator = ({ typingUsers = [] }) => {
  if (typingUsers.length === 0) return null;

  let text = '';
  if (typingUsers.length === 1) text = `${typingUsers[0]} is typing`;
  else if (typingUsers.length === 2) text = `${typingUsers[0]} and ${typingUsers[1]} are typing`;
  else text = 'Several people are typing';

  return (
    <Box
      sx={{
        display: 'flex', alignItems: 'center', gap: 1.2,
        px: 3, py: 0.8,
        bgcolor: 'background.paper',
        animation: 'slideUp 0.2s ease-out',
        '@keyframes slideUp': {
          from: { opacity: 0, transform: `translateY(6px)'` },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
      }}
    >
      <Box sx={{ display: 'flex', gap: '3px', alignItems: 'center' }}>
        {[0, 1, 2].map((i) => (
          <Box
            key={i}
            sx={{
              width: 5, height: 5, borderRadius: '50%', bgcolor: 'secondary.main',
              animation: 'typingBounce 1.4s infinite ease-in-out',
              animationDelay: `${i * 0.16}s`,
              '@keyframes typingBounce': {
                '0%, 80%, 100%': { transform: 'scale(0.5)', opacity: 0.3 },
                '40%': { transform: 'scale(1.15)', opacity: 1 },
              },
            }}
          />
        ))}
      </Box>
      <Typography variant="caption" sx={{ color: 'secondary.main', fontWeight: 700 }}>
        {text}
      </Typography>
    </Box>
  );
};

export default TypingIndicator;
