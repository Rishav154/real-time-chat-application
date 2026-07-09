import React, { useState, useRef, useEffect } from 'react';
import { StyleSheet, View, TextInput, Platform, ActivityIndicator } from 'react-native';
import { IconButton, useTheme } from 'react-native-paper';
import { launchImageLibrary } from 'react-native-image-picker';
import client from '../api/client';
import { useSocket } from '../hooks/useSocket';

const MessageInput = ({ roomId, onSendMessage, isDm }) => {
  const theme = useTheme();
  const { socket } = useSocket();
  const [text, setText] = useState('');
  const [uploading, setUploading] = useState(false);
  const [localTyping, setLocalTyping] = useState(false);
  const typingTimeoutRef = useRef(null);

  // Clear typing state on mount/unmount or roomId change
  useEffect(() => {
    setText('');
    if (localTyping && socket) {
      socket.emit('stopTyping', { roomId });
      setLocalTyping(false);
    }
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId, socket]);

  const handleTextChange = (value) => {
    setText(value);
    
    if (!socket) return;

    if (!localTyping && value.trim().length > 0) {
      setLocalTyping(true);
      socket.emit('typing', { roomId });
    }

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('stopTyping', { roomId });
      setLocalTyping(false);
    }, 2000);
  };

  const handleSend = () => {
    if (!text.trim()) return;

    onSendMessage(text.trim());
    setText('');

    if (socket) {
      socket.emit('stopTyping', { roomId });
      setLocalTyping(false);
    }
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
  };

  const handlePickImage = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 0.8,
      },
      async (response) => {
        if (response.didCancel) return;
        if (response.errorCode) {
          console.error('Image Picker Error:', response.errorMessage);
          return;
        }

        const asset = response.assets?.[0];
        if (!asset) return;

        setUploading(true);

        const formData = new FormData();
        formData.append('image', {
          uri: Platform.OS === 'android' ? asset.uri : asset.uri.replace('file://', ''),
          name: asset.fileName || 'upload.jpg',
          type: asset.type || 'image/jpeg',
        });

        try {
          const apiResponse = await client.post('/upload', formData, {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
          });
          
          // apiResponse.data is the relative path (e.g., /uploads/image-123.jpg)
          onSendMessage('', 'image', apiResponse.data);
        } catch (err) {
          console.error('Error uploading image:', err.message);
        } finally {
          setUploading(false);
        }
      }
    );
  };

  const hasText = text.trim().length > 0;

  return (
    <View style={[style.container, { backgroundColor: theme.colors.surface, borderTopColor: theme.colors.outline }]}>
      <View style={[
        style.inputContainer, 
        { 
          backgroundColor: theme.dark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)',
          borderColor: theme.colors.outline,
        }
      ]}>
        
        {uploading ? (
          <View style={style.loaderContainer}>
            <ActivityIndicator size="small" color={theme.colors.primary} />
          </View>
        ) : (
          <IconButton
            icon="paperclip"
            size={22}
            iconColor={theme.colors.onSurfaceVariant}
            onPress={handlePickImage}
            style={style.iconButton}
          />
        )}

        <TextInput
          value={text}
          onChangeText={handleTextChange}
          placeholder={isDm ? 'Type a private message...' : 'Type a message...'}
          placeholderTextColor={theme.colors.onSurfaceVariant}
          multiline
          maxLength={1000}
          style={[style.textInput, { color: theme.colors.text }]}
        />

        <IconButton
          icon="send"
          size={20}
          disabled={!hasText}
          iconColor={hasText ? '#ffffff' : theme.colors.onSurfaceVariant}
          onPress={handleSend}
          style={[
            style.sendButton,
            {
              backgroundColor: hasText ? theme.colors.primary : 'transparent',
              opacity: hasText ? 1 : 0.5,
            }
          ]}
        />
      </View>
    </View>
  );
};

const style = StyleSheet.create({
  container: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderTopWidth: 1,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 24,
    borderWidth: 1,
    paddingHorizontal: 6,
    paddingVertical: Platform.OS === 'ios' ? 4 : 2,
  },
  loaderContainer: {
    padding: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconButton: {
    margin: 0,
  },
  textInput: {
    flex: 1,
    fontSize: 14,
    maxHeight: 100,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'ios' ? 8 : 4,
    textAlignVertical: 'center',
  },
  sendButton: {
    margin: 0,
    borderRadius: 20,
    width: 36,
    height: 36,
  },
});

export default React.memo(MessageInput);
