import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import client, { setUnauthorizedCallback } from '../api/client';
import { STORAGE_KEYS } from '../constants';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Initialize Auth state from storage
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const savedToken = await AsyncStorage.getItem(STORAGE_KEYS.TOKEN);
        const savedUser = await AsyncStorage.getItem(STORAGE_KEYS.USER);

        if (savedToken && savedUser) {
          setToken(savedToken);
          setUser(JSON.parse(savedUser));
        }
      } catch (err) {
        console.error('Auth Context: Error restoring session:', err);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();

    // Register callback for expired JWT token (401 response interceptor)
    setUnauthorizedCallback(() => {
      setUser(null);
      setToken(null);
      setError('Session expired. Please log in again.');
    });
  }, []);

  const login = async (username, password) => {
    setError(null);
    setLoading(true);
    try {
      const response = await client.post('/auth/login', { username, password });
      const { token: userToken, ...userData } = response.data;

      // Persist locally
      await AsyncStorage.setItem(STORAGE_KEYS.TOKEN, userToken);
      await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData));

      setToken(userToken);
      setUser(userData);
      setLoading(false);
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.message || 'Login failed. Please check credentials.';
      setError(message);
      setLoading(false);
      return { success: false, error: message };
    }
  };

  const register = async (username, email, password) => {
    setError(null);
    setLoading(true);
    try {
      const response = await client.post('/auth/register', { username, email, password });
      const { token: userToken, ...userData } = response.data;

      // Persist locally
      await AsyncStorage.setItem(STORAGE_KEYS.TOKEN, userToken);
      await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData));

      setToken(userToken);
      setUser(userData);
      setLoading(false);
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.message || 'Registration failed.';
      setError(message);
      setLoading(false);
      return { success: false, error: message };
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      // Clear persistence
      await AsyncStorage.removeItem(STORAGE_KEYS.TOKEN);
      await AsyncStorage.removeItem(STORAGE_KEYS.USER);
      
      // Update state
      setToken(null);
      setUser(null);
      setError(null);
    } catch (err) {
      console.error('Auth Context: Error logging out:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        error,
        login,
        register,
        logout,
        setError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
