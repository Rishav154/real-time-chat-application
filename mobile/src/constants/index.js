import { Platform } from 'react-native';

// In Android Emulator, 10.0.2.2 points to the host machine's localhost (127.0.0.1).
// For physical devices, you should replace this with your local machine's IP address.
const DEV_API_URL = Platform.select({
  android: 'http://localhost:5000/api',
  ios: 'http://localhost:5000/api',
});

const DEV_SOCKET_URL = Platform.select({
  android: 'http://localhost:5000',
  ios: 'http://localhost:5000',
});

// Environment configuration.
// If process.env.API_URL is supplied, it is preferred, otherwise falls back to emulator-friendly local URL.
export const API_URL = process.env.API_URL || DEV_API_URL;
export const SOCKET_URL = process.env.SOCKET_URL || DEV_SOCKET_URL;

// Secure Storage Keys
export const STORAGE_KEYS = {
  TOKEN: '@chat_app_token',
  USER: '@chat_app_user',
  THEME_MODE: '@chat_app_theme_mode',
};

// Socket.io event name mappings
export const SOCKET_EVENTS = {
  CONNECT: 'connect',
  DISCONNECT: 'disconnect',
  JOIN_ROOM: 'joinRoom',
  LEAVE_ROOM: 'leaveRoom',
  CHAT_MESSAGE: 'chatMessage',
  TYPING: 'typing',
  STOP_TYPING: 'stopTyping',
  ONLINE_USERS: 'onlineUsers',
  PRIVATE_MESSAGE: 'privateMessage',
  ERROR: 'error',
  USER_STATUS: 'user_status',
};

// Pagination configurations
export const PAGINATION = {
  MESSAGES_LIMIT: 20,
};
