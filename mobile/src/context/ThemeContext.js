import React, { createContext, useState, useEffect, useMemo, useContext } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PaperProvider } from 'react-native-paper';
import { LightTheme, DarkTheme } from '../theme/theme';
import { STORAGE_KEYS } from '../constants';

export const ThemeModeContext = createContext({
  isDarkMode: false,
  toggleTheme: () => {},
  theme: LightTheme,
});

export const ThemeModeProvider = ({ children }) => {
  const systemScheme = useColorScheme();
  const [isDarkMode, setIsDarkMode] = useState(systemScheme === 'dark');

  // Load saved theme preference on startup
  useEffect(() => {
    const loadThemePreference = async () => {
      try {
        const savedMode = await AsyncStorage.getItem(STORAGE_KEYS.THEME_MODE);
        if (savedMode !== null) {
          setIsDarkMode(savedMode === 'dark');
        } else {
          setIsDarkMode(systemScheme === 'dark');
        }
      } catch (err) {
        console.error('Theme Context: Error loading theme mode preference:', err);
      }
    };
    loadThemePreference();
  }, [systemScheme]);

  const toggleTheme = async () => {
    try {
      const nextMode = !isDarkMode;
      setIsDarkMode(nextMode);
      await AsyncStorage.setItem(STORAGE_KEYS.THEME_MODE, nextMode ? 'dark' : 'light');
    } catch (err) {
      console.error('Theme Context: Error saving theme mode preference:', err);
    }
  };

  const theme = useMemo(() => (isDarkMode ? DarkTheme : LightTheme), [isDarkMode]);

  return (
    <ThemeModeContext.Provider value={{ isDarkMode, toggleTheme, theme }}>
      <PaperProvider theme={theme}>
        {children}
      </PaperProvider>
    </ThemeModeContext.Provider>
  );
};

export const useThemeMode = () => {
  const context = useContext(ThemeModeContext);
  if (!context) {
    throw new Error('useThemeMode must be used within a ThemeModeProvider');
  }
  return context;
};
