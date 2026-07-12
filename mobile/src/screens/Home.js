import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, View, FlatList, RefreshControl } from 'react-native';
import { FAB, Searchbar, useTheme } from 'react-native-paper';
import { useAuth } from '../hooks/useAuth';
import { useSocket } from '../hooks/useSocket';
import client from '../api/client';
import RoomCard from '../components/RoomCard';
import OnlineUsers from '../components/OnlineUsers';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorView from '../components/ErrorView';
import Header from '../components/Header';
import { SOCKET_EVENTS } from '../constants';

const Home = ({ navigation }) => {
  const theme = useTheme();
  const { user: currentUser } = useAuth();
  const { socket, onlineUsers } = useSocket();

  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  
  // Search bar states
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  
  // Track typing states for different rooms
  // Format: { [roomId]: [username1, username2...] }
  const [typingState, setTypingState] = useState({});

  // Fetch rooms list from database
  const fetchRooms = useCallback(async (showIndicator = true) => {
    if (showIndicator) setLoading(true);
    setErrorMsg('');
    try {
      const response = await client.get('/rooms');
      setRooms(response.data);
    } catch (err) {
      console.error('Home Screen: Error fetching rooms:', err.message);
      setErrorMsg(err.response?.data?.message || 'Failed to load chat rooms.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  // Handle Socket Events for incoming messages, updates, and typing indicators
  useEffect(() => {
    if (!socket) return;

    // Handle updates when a new message is received
    const handleIncomingMessage = (newMessage) => {
      // 1. Refresh or update rooms list locally to increment unread counts
      setRooms((prevRooms) => {
        const roomExists = prevRooms.some((r) => r._id === newMessage.room);
        
        if (roomExists) {
          return prevRooms.map((r) => {
            if (r._id === newMessage.room) {
              // Increment unread count if we are not actively in the chat window
              return { 
                ...r, 
                unreadCount: (r.unreadCount || 0) + 1,
                updatedAt: new Date().toISOString() // Push room to the top
              };
            }
            return r;
          }).sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
        } else {
          // If the room isn't in our active list, refresh all rooms from API
          fetchRooms(false);
          return prevRooms;
        }
      });
    };

    socket.on(SOCKET_EVENTS.CHAT_MESSAGE, handleIncomingMessage);
    socket.on(SOCKET_EVENTS.PRIVATE_MESSAGE, handleIncomingMessage);

    // Monitor typing events
    socket.on(SOCKET_EVENTS.TYPING, ({ roomId, username }) => {
      setTypingState((prev) => {
        const list = prev[roomId] || [];
        if (list.includes(username)) return prev;
        return { ...prev, [roomId]: [...list, username] };
      });
    });

    socket.on(SOCKET_EVENTS.STOP_TYPING, ({ roomId, username }) => {
      setTypingState((prev) => {
        const list = prev[roomId] || [];
        return { ...prev, [roomId]: list.filter((name) => name !== username) };
      });
    });

    return () => {
      socket.off(SOCKET_EVENTS.CHAT_MESSAGE, handleIncomingMessage);
      socket.off(SOCKET_EVENTS.PRIVATE_MESSAGE, handleIncomingMessage);
      socket.off(SOCKET_EVENTS.TYPING);
      socket.off(SOCKET_EVENTS.STOP_TYPING);
    };
  }, [socket, fetchRooms]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchRooms(false);
  };

  // Navigate to Room or DM
  const handleSelectRoom = (room) => {
    // Reset unread count locally
    setRooms((prev) =>
      prev.map((r) => (r._id === room._id ? { ...r, unreadCount: 0 } : r))
    );

    if (room.type === 'dm') {
      navigation.navigate('PrivateChat', { room });
    } else {
      navigation.navigate('RoomChat', { room });
    }
  };

  // Start direct message from Online User click
  const handleStartDm = async (user) => {
    try {
      setLoading(true);
      // Create or fetch the DM room from DB
      const response = await client.post('/rooms', {
        type: 'dm',
        recipientId: user._id,
      });

      const targetRoom = response.data;
      
      // Update local rooms list if not already present
      setRooms((prev) => {
        const exists = prev.some((r) => r._id === targetRoom._id);
        if (exists) return prev;
        return [targetRoom, ...prev];
      });

      setLoading(false);
      navigation.navigate('PrivateChat', { room: targetRoom });
    } catch (err) {
      setLoading(false);
      console.error('Home Screen: Error initiating DM:', err.message);
    }
  };

  // Filtered rooms search list
  const filteredRooms = rooms.filter((room) => {
    let name = room.name;
    if (room.type === 'dm') {
      const other = room.members?.find((m) => m._id !== currentUser?._id);
      name = other ? other.username : 'Direct Message';
    }
    return (name || '').toLowerCase().includes(searchQuery.toLowerCase());
  });

  // Top Bar Actions
  const headerActions = [
    {
      icon: 'compass-outline',
      onPress: () => navigation.navigate('Explore'),
    },
    {
      icon: showSearch ? 'close' : 'magnify',
      onPress: () => {
        setShowSearch(!showSearch);
        if (showSearch) setSearchQuery('');
      },
    },
    {
      icon: 'account-cog',
      onPress: () => navigation.navigate('Settings'),
    },
    {
      icon: 'account-circle',
      onPress: () => navigation.navigate('Profile'),
    },
  ];

  return (
    <View style={[style.container, { backgroundColor: theme.colors.background }]}>
      <Header 
        title="ChatPulse" 
        subtitle={currentUser ? `@${currentUser.username}` : ''}
        actions={headerActions}
      />

      {showSearch && (
        <View style={[style.searchWrapper, { backgroundColor: theme.colors.surface }]}>
          <Searchbar
            placeholder="Search conversations..."
            onChangeText={setSearchQuery}
            value={searchQuery}
            style={style.searchBar}
            inputStyle={style.searchInput}
          />
        </View>
      )}

      {loading && !refreshing ? (
        <LoadingSpinner />
      ) : errorMsg ? (
        <ErrorView errorMsg={errorMsg} onRetry={() => fetchRooms()} />
      ) : (
        <View style={style.listWrapper}>
          <FlatList
            data={filteredRooms}
            keyExtractor={(item) => item._id}
            renderItem={({ item }) => (
              <RoomCard
                room={item}
                active={false}
                currentUser={currentUser}
                onlineUsers={onlineUsers}
                typingUsers={typingState[item._id]}
                onPress={() => handleSelectRoom(item)}
              />
            )}
            ListHeaderComponent={
              <OnlineUsers 
                currentUser={currentUser} 
                onlineUsers={onlineUsers}
                onStartDm={handleStartDm}
              />
            }
            ListEmptyComponent={
              <EmptyState 
                title={searchQuery ? 'No Results Found' : 'No Active Conversations'}
                description={searchQuery ? 'Try searching for a different channel or username.' : 'Tap the FAB or click on an online user to start chatting.'}
                iconName={searchQuery ? 'magnify-close' : 'chat-processing-outline'}
              />
            }
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={[theme.colors.primary]}
                tintColor={theme.colors.primary}
              />
            }
            contentContainerStyle={style.listContent}
          />
        </View>
      )}

      <FAB
        icon="plus"
        label="Create Room"
        onPress={() => navigation.navigate('CreateRoom')}
        style={[style.fab, { backgroundColor: theme.colors.primary }]}
        color="#ffffff"
      />
    </View>
  );
};

const style = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchWrapper: {
    paddingHorizontal: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.05)',
  },
  searchBar: {
    height: 40,
    elevation: 0,
    borderRadius: 8,
  },
  searchInput: {
    minHeight: 0,
  },
  listWrapper: {
    flex: 1,
  },
  listContent: {
    flexGrow: 1,
    paddingBottom: 96, // Clear the FAB
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    borderRadius: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 6,
  },
});

export default Home;
