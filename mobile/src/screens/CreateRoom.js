import React, { useState } from 'react';
import { StyleSheet, View, KeyboardAvoidingView, ScrollView, Platform, Keyboard, TouchableWithoutFeedback } from 'react-native';
import { Text, TextInput, Button, useTheme } from 'react-native-paper';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import client from '../api/client';
import Header from '../components/Header';

const CreateRoom = ({ navigation }) => {
  const theme = useTheme();
  
  const [roomName, setRoomName] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleCreateRoom = async () => {
    if (!roomName.trim()) return;

    Keyboard.dismiss();
    setLoading(true);
    setErrorMsg('');

    try {
      const response = await client.post('/rooms', {
        name: roomName.trim(),
        type: 'group',
      });

      setLoading(false);
      // Navigate to the newly created room (or go back to room list)
      const newRoom = response.data;
      navigation.replace('RoomChat', { room: newRoom });
    } catch (err) {
      setLoading(false);
      console.error('CreateRoom Screen: Error creating room:', err.message);
      setErrorMsg(err.response?.data?.message || 'Failed to create room. Please try again.');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[style.container, { backgroundColor: theme.colors.background }]}
    >
      <Header title="Create Channel" onBack={() => navigation.goBack()} />

      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView contentContainerStyle={style.scrollContainer} keyboardShouldPersistTaps="handled">
          
          <View style={style.card}>
            <View style={[style.iconWrapper, { backgroundColor: theme.colors.primaryContainer }]}>
              <MaterialCommunityIcons name="tag-outline" size={36} color={theme.colors.primary} />
            </View>

            <Text variant="headlineSmall" style={[style.title, { color: theme.colors.text }]}>
              New Group Channel
            </Text>
            
            <Text variant="bodyMedium" style={[style.desc, { color: theme.colors.onSurfaceVariant }]}>
              Channels are public spaces where users can discuss specific topics or collaborate in real-time.
            </Text>

            {errorMsg ? (
              <View style={[style.errorContainer, { backgroundColor: theme.colors.errorContainer }]}>
                <MaterialCommunityIcons name="alert-circle-outline" size={20} color={theme.colors.error} />
                <Text style={[style.errorText, { color: theme.colors.onErrorContainer }]}>
                  {errorMsg}
                </Text>
              </View>
            ) : null}

            <TextInput
              label="Channel Name"
              value={roomName}
              onChangeText={setRoomName}
              mode="outlined"
              placeholder="e.g. design-team, announcements"
              autoFocus
              maxLength={40}
              outlineColor={theme.colors.outline}
              activeOutlineColor={theme.colors.primary}
              style={style.input}
              disabled={loading}
            />

            <Button
              mode="contained"
              onPress={handleCreateRoom}
              disabled={!roomName.trim() || loading}
              loading={loading}
              style={style.createButton}
              labelStyle={style.buttonLabel}
            >
              Create Channel
            </Button>
          </View>

        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

const style = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingVertical: 24,
    justifyContent: 'center',
  },
  card: {
    alignItems: 'center',
    padding: 24,
  },
  iconWrapper: {
    width: 76,
    height: 76,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontWeight: '800',
    marginBottom: 8,
  },
  desc: {
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 24,
    paddingHorizontal: 8,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
    marginBottom: 16,
    width: '100%',
  },
  errorText: {
    marginLeft: 8,
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  input: {
    width: '100%',
    marginBottom: 20,
    backgroundColor: 'transparent',
  },
  createButton: {
    width: '100%',
    paddingVertical: 4,
    borderRadius: 10,
  },
  buttonLabel: {
    fontWeight: '700',
    fontSize: 16,
  },
});

export default CreateRoom;
