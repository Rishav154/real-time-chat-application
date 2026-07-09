import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Text, useTheme } from 'react-native-paper';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

const ErrorView = ({ errorMsg, onRetry, iconName = 'alert-circle-outline' }) => {
  const theme = useTheme();

  return (
    <View style={[style.container, { backgroundColor: theme.colors.background }]}>
      <MaterialCommunityIcons 
        name={iconName} 
        size={64} 
        color={theme.colors.error} 
        style={style.icon}
      />
      <Text variant="headlineSmall" style={[style.title, { color: theme.colors.text }]}>
        Oops! Something went wrong
      </Text>
      <Text variant="bodyMedium" style={[style.message, { color: theme.colors.onSurfaceVariant }]}>
        {errorMsg || 'We encountered an error. Please try again.'}
      </Text>
      {onRetry && (
        <Button 
          mode="contained" 
          onPress={onRetry} 
          style={style.button}
          labelStyle={style.buttonLabel}
        >
          Try Again
        </Button>
      )}
    </View>
  );
};

const style = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  icon: {
    marginBottom: 16,
  },
  title: {
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  message: {
    textAlign: 'center',
    marginBottom: 24,
    maxWidth: 300,
    lineHeight: 20,
  },
  button: {
    paddingHorizontal: 8,
  },
  buttonLabel: {
    fontWeight: '700',
  },
});

export default React.memo(ErrorView);
