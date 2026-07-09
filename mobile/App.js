import React from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeModeProvider, useThemeMode } from './src/context/ThemeContext';
import { AuthProvider } from './src/context/AuthContext';
import { SocketProvider } from './src/context/SocketContext';
import AppNavigator from './src/navigation/AppNavigator';

const MainApp = () => {
  const { theme } = useThemeMode();

  return (
    <SafeAreaProvider>
      <StatusBar 
        backgroundColor={theme.colors.surface} 
        barStyle={theme.dark ? 'light-content' : 'dark-content'} 
      />
      <AuthProvider>
        <SocketProvider>
          <AppNavigator />
        </SocketProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
};

const App = () => {
  return (
    <ThemeModeProvider>
      <MainApp />
    </ThemeModeProvider>
  );
};

export default App;
