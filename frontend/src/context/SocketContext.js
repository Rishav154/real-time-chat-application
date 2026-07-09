import React, { createContext, useEffect, useState, useContext } from 'react';
import io from 'socket.io-client';
import { AuthContext } from './AuthContext';

export const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const { token, logout } = useContext(AuthContext);
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);

  useEffect(() => {
    if (!token) {
      setSocket(null);
      setOnlineUsers([]);
      return;
    }

    const SOCKET_URL = process.env.REACT_APP_SOCKET_URL;
    
    // Connect to socket with JWT auth handshake
    const socketInstance = io(SOCKET_URL, {
      auth: {
        token: `Bearer ${token}`,
      },
      transports: ['websocket'],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socketInstance.on('connect', () => {
      if (process.env.NODE_ENV !== 'production') {
        console.log('Connected to socket server');
      }
    });

    socketInstance.on('connect_error', (err) => {
      if (process.env.NODE_ENV !== 'production') {
        console.error('Socket connection error:', err.message);
      }
      if (err.message.includes('Authentication error')) {
        // If auth fails, sign out client
        logout();
      }
    });

    // Presence listeners
    socketInstance.on('onlineUsers', (users) => {
      setOnlineUsers(users);
    });

    socketInstance.on('user_status', ({ userId, isOnline, lastSeen }) => {
      setOnlineUsers((prev) => {
        const exists = prev.find((u) => u._id === userId);
        if (exists) {
          return prev.map((u) =>
            u._id === userId ? { ...u, isOnline, lastSeen } : u
          );
        } else {
          // If not in our list (rare status update), we don't know username yet, but we'll fetch users on demand
          return prev;
        }
      });
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, [token, logout]);

  return (
    <SocketContext.Provider value={{ socket, onlineUsers, setOnlineUsers }}>
      {children}
    </SocketContext.Provider>
  );
};
