import React from 'react';
import { StyleSheet, View } from 'react-native';
import { ActivityIndicator, useTheme } from 'react-native-paper';

const LoadingSpinner = ({ size = 'large', color }) => {
  const theme = useTheme();
  const spinnerColor = color || theme.colors.primary;

  return (
    <View style={style.container}>
      <ActivityIndicator size={size} color={spinnerColor} />
    </View>
  );
};

const style = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default React.memo(LoadingSpinner);
