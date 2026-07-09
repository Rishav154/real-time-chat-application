import { MD3LightTheme, MD3DarkTheme } from 'react-native-paper';

const commonTheme = {
  roundness: 12,
};

// Light theme color palette
export const LightTheme = {
  ...MD3LightTheme,
  ...commonTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#4f46e5', // Indigo
    primaryContainer: '#e0e0ff',
    secondary: '#0d9488', // Teal
    secondaryContainer: '#ccfbf1',
    background: '#f8fafc', // Canvas background
    surface: '#ffffff', // Cards, sidebar
    surfaceVariant: '#f1f5f9',
    error: '#ef4444',
    success: '#10b981',
    warning: '#f59e0b',
    text: '#0f172a', // Main headings & text
    onSurface: '#0f172a',
    onSurfaceVariant: '#64748b', // Subheadings, labels
    placeholder: '#94a3b8',
    outline: 'rgba(15, 23, 42, 0.08)',
    divider: 'rgba(15, 23, 42, 0.08)',
    ownBubble: '#4f46e5',
    otherBubble: '#ffffff',
    ownText: '#ffffff',
    otherText: '#0f172a',
  },
};

// Dark theme color palette
export const DarkTheme = {
  ...MD3DarkTheme,
  ...commonTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#818cf8', // Indigo Light
    primaryContainer: '#312e81',
    secondary: '#2dd4bf', // Teal Light
    secondaryContainer: '#115e59',
    background: '#090d16', // Dark canvas background
    surface: '#111827', // Dark panels/cards
    surfaceVariant: '#1f2937',
    error: '#f87171',
    success: '#34d399',
    warning: '#fbbf24',
    text: '#f8fafc',
    onSurface: '#f8fafc',
    onSurfaceVariant: '#94a3b8',
    placeholder: '#4b5563',
    outline: 'rgba(255, 255, 255, 0.08)',
    divider: 'rgba(255, 255, 255, 0.08)',
    ownBubble: '#818cf8',
    otherBubble: '#1f2937',
    ownText: '#ffffff',
    otherText: '#f8fafc',
  },
};
