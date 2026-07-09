import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { Surface, Text, useTheme } from 'react-native-paper';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { SOCKET_URL } from '../constants';
import Avatar from './Avatar';

const MessageBubble = ({ message, isCurrentUser, showSenderName, isGroupChat = false }) => {
  const theme = useTheme();
  const { sender, text, createdAt, type, imageUrl } = message;

  const formatTime = (isoString) => {
    try {
      const date = new Date(isoString);
      const hours = date.getHours().toString().padStart(2, '0');
      const minutes = date.getMinutes().toString().padStart(2, '0');
      return `${hours}:${minutes}`;
    } catch (e) {
      return '';
    }
  };

  const getFullImageUrl = (path) => {
    if (!path) return '';
    if (path.startsWith('http')) return path;
    // Map relative backend paths to local host URL (e.g., /uploads/image-123.jpg)
    return `${SOCKET_URL}${path}`;
  };

  return (
    <View 
      style={[
        style.container, 
        isCurrentUser ? style.alignRight : style.alignLeft
      ]}
    >
      <View 
        style={[
          style.messageRow, 
          isCurrentUser ? style.rowReverse : style.rowNormal
        ]}
      >
        {/* Render sender avatar only for others in Group Chats */}
        {isGroupChat && !isCurrentUser && showSenderName && (
          <View style={style.avatarWrapper}>
            <Avatar name={sender?.username || 'User'} size={28} />
          </View>
        )}
        
        {/* Spacer for sender alignment if avatar is hidden */}
        {isGroupChat && !isCurrentUser && !showSenderName && (
          <View style={style.avatarSpacer} />
        )}

        <View style={style.messageBody}>
          {/* Sender Name in Group Chat */}
          {isGroupChat && !isCurrentUser && showSenderName && (
            <Text 
              variant="bodySmall" 
              style={[style.senderName, { color: theme.colors.secondary }]}
            >
              {sender?.username || 'User'}
            </Text>
          )}

          {/* Bubble surface */}
          <Surface
            style={[
              style.bubble,
              {
                backgroundColor: isCurrentUser
                  ? theme.colors.ownBubble
                  : theme.colors.otherBubble,
                borderTopRightRadius: isCurrentUser ? 4 : 18,
                borderTopLeftRadius: isCurrentUser ? 18 : 4,
                borderColor: isCurrentUser ? 'transparent' : theme.colors.outline,
                borderWidth: isCurrentUser ? 0 : 1,
              }
            ]}
            elevation={isCurrentUser ? 1 : 0}
          >
            {type === 'image' && imageUrl ? (
              <Image 
                source={{ uri: getFullImageUrl(imageUrl) }} 
                style={style.messageImage} 
                resizeMode="cover"
              />
            ) : (
              <Text 
                variant="bodyMedium" 
                style={{ 
                  color: isCurrentUser ? theme.colors.ownText : theme.colors.otherText,
                  lineHeight: 18,
                }}
              >
                {text}
              </Text>
            )}
          </Surface>

          {/* Footer containing timestamp and read checkmark */}
          <View style={[style.footer, isCurrentUser ? style.footerRight : style.footerLeft]}>
            <Text 
              variant="bodySmall" 
              style={[style.time, { color: theme.colors.onSurfaceVariant }]}
            >
              {formatTime(createdAt)}
            </Text>
            {isCurrentUser && (
              <MaterialCommunityIcons 
                name="check-all" 
                size={14} 
                color={theme.colors.secondary} 
                style={style.checkmark}
              />
            )}
          </View>
        </View>
      </View>
    </View>
  );
};

const style = StyleSheet.create({
  container: {
    marginVertical: 4,
    width: '100%',
  },
  alignRight: {
    alignItems: 'flex-end',
  },
  alignLeft: {
    alignItems: 'flex-start',
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    maxWidth: '85%',
  },
  rowNormal: {
    flexDirection: 'row',
  },
  rowReverse: {
    flexDirection: 'row-reverse',
  },
  avatarWrapper: {
    marginRight: 6,
    marginBottom: 16,
  },
  avatarSpacer: {
    width: 34,
  },
  messageBody: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  senderName: {
    fontSize: 11,
    fontWeight: '700',
    marginLeft: 6,
    marginBottom: 2,
  },
  bubble: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 18,
    overflow: 'hidden',
  },
  messageImage: {
    width: 200,
    height: 150,
    borderRadius: 10,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
    paddingHorizontal: 6,
  },
  footerRight: {
    alignSelf: 'flex-end',
  },
  footerLeft: {
    alignSelf: 'flex-start',
  },
  time: {
    fontSize: 10,
  },
  checkmark: {
    marginLeft: 3,
  },
});

export default React.memo(MessageBubble);
