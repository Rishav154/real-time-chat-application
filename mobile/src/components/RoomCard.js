import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Surface, Text, TouchableRipple, useTheme } from 'react-native-paper';
import Avatar from './Avatar';

const RoomCard = ({ room, active, currentUser, onlineUsers = [], typingUsers = [], onPress }) => {
  const theme = useTheme();

  let displayName = room.name;
  const isDm = room.type === 'dm';
  let isOnline = false;
  let otherMember = null;

  if (isDm) {
    otherMember = (room.members || []).find((m) => m._id !== currentUser?._id);
    displayName = otherMember ? otherMember.username : 'Direct Message';
    isOnline = otherMember ? onlineUsers.some((u) => u._id === otherMember._id) : false;
  }

  const isSomeoneTyping = typingUsers && typingUsers.length > 0;
  const unreadCount = room.unreadCount || 0;

  // Simple date formatter for room last updated time
  const formatTime = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  return (
    <Surface
      style={[
        style.card,
        {
          backgroundColor: active 
            ? (theme.dark ? 'rgba(129, 140, 248, 0.12)' : 'rgba(79, 70, 229, 0.08)')
            : theme.colors.surface,
          borderColor: active
            ? (theme.dark ? 'rgba(129, 140, 248, 0.25)' : 'rgba(79, 70, 229, 0.15)')
            : 'transparent',
        }
      ]}
      elevation={active ? 1 : 0}
    >
      <TouchableRipple
        onPress={onPress}
        rippleColor={theme.dark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)'}
        style={style.ripple}
      >
        <View style={style.container}>
          {active && (
            <View 
              style={[
                style.activeIndicator, 
                { backgroundColor: theme.colors.primary }
              ]}
            />
          )}
          
          <Avatar 
            name={displayName}
            isGroup={!isDm}
            isOnline={isOnline}
            size={46}
          />

          <View style={style.content}>
            <View style={style.row}>
              <Text 
                variant="bodyLarge" 
                numberOfLines={1}
                style={[
                  style.title, 
                  { 
                    color: theme.colors.text,
                    fontWeight: unreadCount > 0 || active ? '700' : '600'
                  }
                ]}
              >
                {displayName}
              </Text>
              <Text 
                variant="bodySmall" 
                style={[style.time, { color: theme.colors.onSurfaceVariant }]}
              >
                {formatTime(room.updatedAt)}
              </Text>
            </View>

            <View style={style.row}>
              {isSomeoneTyping ? (
                <Text 
                  variant="bodyMedium" 
                  style={[style.typing, { color: theme.colors.secondary }]}
                  numberOfLines={1}
                >
                  typing...
                </Text>
              ) : (
                <Text 
                  variant="bodyMedium" 
                  style={[style.subtitle, { color: theme.colors.onSurfaceVariant }]}
                  numberOfLines={1}
                >
                  {isDm ? `Direct Chat with ${displayName}` : 'Group channel'}
                </Text>
              )}

              {unreadCount > 0 && (
                <View 
                  style={[
                    style.badge, 
                    { backgroundColor: theme.colors.secondary }
                  ]}
                >
                  <Text style={style.badgeText}>
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </Text>
                </View>
              )}
            </View>
          </View>
        </View>
      </TouchableRipple>
    </Surface>
  );
};

const style = StyleSheet.create({
  card: {
    marginHorizontal: 12,
    marginVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  ripple: {
    padding: 12,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  activeIndicator: {
    position: 'absolute',
    left: -12,
    top: 4,
    bottom: 4,
    width: 4,
    borderRadius: 2,
  },
  content: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
  },
  title: {
    flex: 1,
    fontSize: 16,
  },
  time: {
    fontSize: 11,
    marginLeft: 8,
  },
  subtitle: {
    flex: 1,
    fontSize: 13,
    marginTop: 2,
  },
  typing: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    marginTop: 2,
  },
  badge: {
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
    marginLeft: 8,
  },
  badgeText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '800',
  },
});

export default React.memo(RoomCard);
