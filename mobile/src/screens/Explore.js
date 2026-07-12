import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, View, FlatList, RefreshControl, TouchableOpacity } from 'react-native';
import { Text, useTheme, Button } from 'react-native-paper';
import client from '../api/client';
import Header from '../components/Header';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorView from '../components/ErrorView';
import EmptyState from '../components/EmptyState';

const Explore = ({ navigation }) => {
  const theme = useTheme();
  
  const [publicRooms, setPublicRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [joiningRoomId, setJoiningRoomId] = useState(null);

  const fetchPublicRooms = useCallback(async (showIndicator = true) => {
    if (showIndicator) setLoading(true);
    setErrorMsg('');
    try {
      const response = await client.get('/rooms/public');
      setPublicRooms(response.data);
    } catch (err) {
      console.error('Explore Screen: Error fetching public rooms:', err.message);
      setErrorMsg(err.response?.data?.message || 'Failed to load public channels.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchPublicRooms();
  }, [fetchPublicRooms]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchPublicRooms(false);
  };

  const handleJoinRoom = async (room) => {
    setJoiningRoomId(room._id);
    try {
      const response = await client.post(`/rooms/${room._id}/join`);
      const joinedRoom = response.data;
      // Navigate to the chat
      navigation.replace('RoomChat', { room: joinedRoom });
    } catch (err) {
      console.error('Explore Screen: Error joining room:', err.message);
      // Optional: show a toast or alert
    } finally {
      setJoiningRoomId(null);
    }
  };

  return (
    <View style={[style.container, { backgroundColor: theme.colors.background }]}>
      <Header title="Explore Channels" onBack={() => navigation.goBack()} />

      {loading && !refreshing ? (
        <LoadingSpinner />
      ) : errorMsg ? (
        <ErrorView errorMsg={errorMsg} onRetry={() => fetchPublicRooms()} />
      ) : (
        <FlatList
          data={publicRooms}
          keyExtractor={(item) => item._id}
          contentContainerStyle={style.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[theme.colors.primary]}
              tintColor={theme.colors.primary}
            />
          }
          ListEmptyComponent={
            <EmptyState 
              title="No Public Channels"
              description="There are no public channels available to join right now."
              iconName="telescope"
            />
          }
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={[style.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.outline }]}
              onPress={() => handleJoinRoom(item)}
              disabled={joiningRoomId !== null}
            >
              <View style={[style.avatar, { backgroundColor: theme.colors.primaryContainer }]}>
                <Text style={{ color: theme.colors.primary, fontSize: 18, fontWeight: 'bold' }}>
                  {item.name.charAt(0).toUpperCase()}
                </Text>
              </View>
              <View style={style.cardContent}>
                <Text style={[style.roomName, { color: theme.colors.text }]} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={[style.memberCount, { color: theme.colors.onSurfaceVariant }]}>
                  {item.members.length} member{item.members.length !== 1 ? 's' : ''}
                </Text>
              </View>
              <Button 
                mode="contained-tonal"
                loading={joiningRoomId === item._id}
                onPress={() => handleJoinRoom(item)}
                disabled={joiningRoomId !== null}
              >
                Join
              </Button>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
};

const style = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    padding: 16,
    flexGrow: 1,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  cardContent: {
    flex: 1,
  },
  roomName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  memberCount: {
    fontSize: 13,
  },
});

export default Explore;
