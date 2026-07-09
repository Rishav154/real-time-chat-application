import React, { useState, useEffect, useRef, useCallback } from 'react';
import { StyleSheet, View, FlatList, KeyboardAvoidingView, Platform } from 'react-native';
import { useAuth } from '../hooks/useAuth';
import { useSocket } from '../hooks/useSocket';
import client from '../api/client';
import MessageBubble from '../components/MessageBubble';
import MessageInput from '../components/MessageInput';
import TypingIndicator from '../components/TypingIndicator';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorView from '../components/ErrorView';
import Header from '../components/Header';
import Avatar from '../components/Avatar';
import { SOCKET_EVENTS } from '../constants';

const PrivateChat = ({ route, navigation }) => {
  const { room } = route.params;
  const { user: currentUser } = useAuth();
  const { socket, onlineUsers } = useSocket();

  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [typingUsers, setTypingUsers] = useState([]);

  const flatListRef = useRef(null);

  // Identify recipient details
  const otherMember = (room.members || []).find((m) => m._id !== currentUser?._id);
  const displayName = otherMember ? otherMember.username : 'Direct Message';
  const isOnline = otherMember ? onlineUsers.some((u) => u._id === otherMember._id) : false;

  // Fetch DM messages
  const fetchMessages = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const response = await client.get(`/messages/${room._id}`);
      setMessages(response.data);
    } catch (err) {
      console.error('PrivateChat Screen: Error fetching messages:', err.message);
      setErrorMsg(err.response?.data?.message || 'Failed to load private messages.');
    } finally {
      setLoading(false);
    }
  }, [room._id]);

  useEffect(() => {
    fetchMessages();

    if (!socket) return;

    // Join DM room channel
    socket.emit(SOCKET_EVENTS.JOIN_ROOM, room._id);

    // Listen for incoming private messages
    const handleNewPrivateMessage = (newMessage) => {
      if (newMessage.room === room._id) {
        setMessages((prev) => [...prev, newMessage]);
      }
    };

    socket.on(SOCKET_EVENTS.PRIVATE_MESSAGE, handleNewPrivateMessage);

    // Typing presence listeners
    socket.on(SOCKET_EVENTS.TYPING, ({ roomId, username, userId }) => {
      if (roomId === room._id && userId !== currentUser?._id) {
        setTypingUsers((prev) => (prev.includes(username) ? prev : [...prev, username]));
      }
    });

    socket.on(SOCKET_EVENTS.STOP_TYPING, ({ roomId, username }) => {
      if (roomId === room._id) {
        setTypingUsers((prev) => prev.filter((name) => name !== username));
      }
    });

    return () => {
      // Leave DM room channel
      socket.emit(SOCKET_EVENTS.LEAVE_ROOM, room._id);
      socket.off(SOCKET_EVENTS.PRIVATE_MESSAGE, handleNewPrivateMessage);
      socket.off(SOCKET_EVENTS.TYPING);
      socket.off(SOCKET_EVENTS.STOP_TYPING);
    };
  }, [room._id, socket, fetchMessages, currentUser?._id]);

  // Send message handler
  const handleSendMessage = (text, type = 'text', imageUrl = '') => {
    if (!socket || !otherMember) return;
    
    // Emit private message event
    socket.emit(SOCKET_EVENTS.PRIVATE_MESSAGE, {
      recipientId: otherMember._id,
      roomId: room._id,
      text,
      type,
      imageUrl,
    });
  };

  // Autoscroll logic
  const handleContentSizeChange = () => {
    if (messages.length > 0) {
      flatListRef.current?.scrollToEnd({ animated: true });
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      style={style.container}
    >
      <Header
        title={displayName}
        subtitle={isOnline ? 'Online now' : 'Offline'}
        onBack={() => navigation.goBack()}
        avatar={
          <Avatar 
            name={displayName} 
            isOnline={isOnline} 
            size={34} 
          />
        }
      />

      {loading ? (
        <LoadingSpinner />
      ) : errorMsg ? (
        <ErrorView errorMsg={errorMsg} onRetry={fetchMessages} />
      ) : (
        <View style={style.chatArea}>
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={(item) => item._id}
            renderItem={({ item }) => (
              <MessageBubble
                message={item}
                isCurrentUser={item.sender._id === currentUser?._id}
                showSenderName={false}
                isGroupChat={false}
              />
            )}
            onContentSizeChange={handleContentSizeChange}
            onLayout={handleContentSizeChange}
            contentContainerStyle={style.listContent}
          />
          
          <TypingIndicator typingUsers={typingUsers} />
          
          <MessageInput
            roomId={room._id}
            onSendMessage={handleSendMessage}
            isDm={true}
          />
        </View>
      )}
    </KeyboardAvoidingView>
  );
};

const style = StyleSheet.create({
  container: {
    flex: 1,
  },
  chatArea: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 12,
    paddingVertical: 16,
    flexGrow: 1,
  },
});

export default PrivateChat;
