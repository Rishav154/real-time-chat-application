import React from 'react';
import { StyleSheet, View, FlatList } from 'react-native';
import { Text, TouchableRipple, useTheme } from 'react-native-paper';
import Avatar from './Avatar';

const OnlineUsers = ({ currentUser, onlineUsers = [], onStartDm }) => {
  const theme = useTheme();

  // Exclude current user from online users list
  const activeOthers = onlineUsers.filter((u) => u._id !== currentUser?._id);

  if (activeOthers.length === 0) {
    return null; // Don't show anything if no other users are online
  }

  const renderUserItem = ({ item }) => {
    return (
      <View style={style.itemContainer}>
        <TouchableRipple
          onPress={() => onStartDm(item)}
          rippleColor={theme.dark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)'}
          style={style.ripple}
        >
          <View style={style.innerContainer}>
            <Avatar 
              name={item.username} 
              isOnline={true} 
              size={50}
            />
            <Text 
              variant="labelMedium" 
              numberOfLines={1} 
              style={[style.username, { color: theme.colors.text }]}
            >
              {item.username}
            </Text>
          </View>
        </TouchableRipple>
      </View>
    );
  };

  return (
    <View style={[style.sectionContainer, { borderBottomColor: theme.colors.outline }]}>
      <Text variant="titleSmall" style={[style.sectionTitle, { color: theme.colors.onSurfaceVariant }]}>
        ONLINE NOW ({activeOthers.length})
      </Text>
      <FlatList
        data={activeOthers}
        keyExtractor={(item) => item._id}
        renderItem={renderUserItem}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={style.listContent}
      />
    </View>
  );
};

const style = StyleSheet.create({
  sectionContainer: {
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  listContent: {
    paddingHorizontal: 12,
  },
  itemContainer: {
    marginHorizontal: 4,
    borderRadius: 12,
    overflow: 'hidden',
    width: 72,
  },
  ripple: {
    borderRadius: 12,
    paddingVertical: 6,
  },
  innerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  username: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 6,
    textAlign: 'center',
    width: '100%',
    paddingHorizontal: 4,
  },
});

export default React.memo(OnlineUsers);
