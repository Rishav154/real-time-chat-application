import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Avatar as PaperAvatar, useTheme } from 'react-native-paper';

const Avatar = ({ name, imageUrl, isOnline = false, size = 44, isGroup = false }) => {
  const theme = useTheme();

  // Extract initials (max 2 characters)
  const getInitials = (username) => {
    if (!username) return '?';
    const parts = username.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return username.substring(0, Math.min(username.length, 2)).toUpperCase();
  };

  const badgeSize = Math.max(10, Math.floor(size * 0.25));
  const badgePosition = Math.floor(size * 0.05);

  const renderAvatar = () => {
    if (imageUrl) {
      return (
        <PaperAvatar.Image 
          size={size} 
          source={{ uri: imageUrl }} 
          style={{ backgroundColor: theme.colors.surfaceVariant }}
        />
      );
    }

    if (isGroup) {
      return (
        <PaperAvatar.Icon 
          size={size} 
          icon="tag" 
          color="#ffffff"
          style={{
            backgroundColor: theme.colors.primary,
          }}
        />
      );
    }

    const initials = getInitials(name);
    // Custom background styling for avatars
    const colors = ['#4f46e5', '#0d9488', '#ec4899', '#f59e0b', '#8b5cf6', '#10b981'];
    const charCodeSum = (name || '').split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
    const bgColor = colors[charCodeSum % colors.length] || theme.colors.primary;

    return (
      <PaperAvatar.Text
        size={size}
        label={initials}
        color="#ffffff"
        style={{ backgroundColor: bgColor }}
        labelStyle={{ fontSize: size * 0.4, fontWeight: '700' }}
      />
    );
  };

  return (
    <View style={[style.container, { width: size, height: size }]}>
      {renderAvatar()}
      
      {isOnline && !isGroup && (
        <View 
          style={[
            style.onlineBadge, 
            { 
              width: badgeSize, 
              height: badgeSize, 
              borderRadius: badgeSize / 2,
              bottom: badgePosition,
              right: badgePosition,
              backgroundColor: theme.colors.success || '#10b981',
              borderColor: theme.colors.surface,
            }
          ]}
        />
      )}
    </View>
  );
};

const style = StyleSheet.create({
  container: {
    position: 'relative',
  },
  onlineBadge: {
    position: 'absolute',
    borderWidth: 2,
    zIndex: 10,
  },
});

export default React.memo(Avatar);
