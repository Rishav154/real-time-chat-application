import React, { createContext, useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { connectSocket, disconnectSocket } from '../socket/socketService';
import { SOCKET_EVENTS } from '../constants';

export const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const { token, logout } = useAuth();
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);

  useEffect(() => {
    if (!token) {
      disconnectSocket();
      setSocket(null);
      setIsConnected(false);
      setOnlineUsers([]);
      return;
    }

    // Connect to the socket server
    const socketInstance = connectSocket(token);
    setSocket(socketInstance);
    setIsConnected(socketInstance.connected);

    // Setup base event listeners
    socketInstance.on(SOCKET_EVENTS.CONNECT, () => {
      console.log('Socket Context: Connected to socket server');
      setIsConnected(true);
    });

    socketInstance.on(SOCKET_EVENTS.DISCONNECT, (reason) => {
      console.log('Socket Context: Disconnected from socket server, reason:', reason);
      setIsConnected(false);
    });

    // Handle authentication handshake failures
    socketInstance.on('connect_error', (err) => {
      console.error('Socket Context: Connection error:', err.message);
      if (err.message && err.message.includes('Authentication error')) {
        console.warn('Socket Context: Authentication failed, performing auto-logout');
        logout();
      }
    });

    // Presence: Fetch initial list of online users
    socketInstance.on(SOCKET_EVENTS.ONLINE_USERS, (usersList) => {
      setOnlineUsers(usersList);
    });

    // Presence: Monitor online/offline status updates
    socketInstance.on(SOCKET_EVENTS.USER_STATUS, ({ userId, isOnline, lastSeen }) => {
      setOnlineUsers((prevUsers) => {
        const userExists = prevUsers.some((u) => u._id === userId);
        if (userExists) {
          return prevUsers.map((u) =>
            u._id === userId ? { ...u, isOnline, lastSeen } : u
          );
        }
        return prevUsers;
      });
    });

    return () => {
      // Clean up event listeners for this provider instance
      socketInstance.off(SOCKET_EVENTS.CONNECT);
      socketInstance.off(SOCKET_EVENTS.DISCONNECT);
      socketInstance.off('connect_error');
      socketInstance.off(SOCKET_EVENTS.ONLINE_USERS);
      socketInstance.off(SOCKET_EVENTS.USER_STATUS);
      disconnectSocket();
    };
  }, [token, logout]);

  return (
    <SocketContext.Provider value={{ socket, isConnected, onlineUsers, setOnlineUsers }}>
      {children}
    </SocketContext.Provider>
  );
};
