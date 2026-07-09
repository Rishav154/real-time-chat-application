import io from 'socket.io-client';
import { SOCKET_URL } from '../constants';

let socket = null;

export const connectSocket = (token) => {
  if (socket) {
    console.log('Socket Service: Reusing existing socket connection');
    return socket;
  }

  console.log('Socket Service: Creating new connection to:', SOCKET_URL);
  
  socket = io(SOCKET_URL, {
    auth: {
      token: `Bearer ${token}`,
    },
    transports: ['websocket'], // Force WebSocket for performance/stability in React Native
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
  });

  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    console.log('Socket Service: Disconnecting socket');
    socket.disconnect();
    socket = null;
  }
};

export const getSocket = () => socket;
