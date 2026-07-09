import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

const EmptyState = ({ title, description, iconName = 'chat-outline' }) => {
  const theme = useTheme();

  return (
    <View style={style.container}>
      <MaterialCommunityIcons 
        name={iconName} 
        size={72} 
        color={theme.colors.onSurfaceVariant} 
        style={[style.icon, { opacity: 0.5 }]}
      />
      <Text variant="titleMedium" style={[style.title, { color: theme.colors.text }]}>
        {title || 'No Chats Yet'}
      </Text>
      <Text variant="bodyMedium" style={[style.description, { color: theme.colors.onSurfaceVariant }]}>
        {description || 'Start a conversation or join a public chat room!'}
      </Text>
    </View>
  );
};

const style = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  icon: {
    marginBottom: 16,
  },
  title: {
    fontWeight: '700',
    marginBottom: 6,
    textAlign: 'center',
  },
  description: {
    textAlign: 'center',
    maxWidth: 260,
    lineHeight: 18,
  },
});

export default React.memo(EmptyState);
