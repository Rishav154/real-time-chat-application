import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL, STORAGE_KEYS } from '../constants';

const client = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds timeout
});

// Request interceptor to attach JWT token to all outbound API calls
client.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem(STORAGE_KEYS.TOKEN);
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error fetching token from storage:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to globalize error handling (e.g., token expiration)
let unauthorizedCallback = null;

export const setUnauthorizedCallback = (callback) => {
  unauthorizedCallback = callback;
};

client.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { response } = error;
    
    // Check if error is 401 (Unauthorized / Token expired)
    if (response && response.status === 401) {
      console.warn('API Client: Unauthorized access or expired JWT detected.');
      
      // Clean up token and user data from storage
      try {
        await AsyncStorage.multiRemove([STORAGE_KEYS.TOKEN, STORAGE_KEYS.USER]);
      } catch (storageError) {
        console.error('Error clearing storage on 401:', storageError);
      }
      
      // Call unauthorized handler if registered
      if (unauthorizedCallback) {
        unauthorizedCallback();
      }
    }
    
    return Promise.reject(error);
  }
);

export default client;
