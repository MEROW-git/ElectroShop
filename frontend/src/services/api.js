import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add session ID to cart requests
api.interceptors.request.use((config) => {
  if (config.url && (config.url.startsWith('/cart') || config.url.startsWith('/orders'))) {
    const sessionId = localStorage.getItem('cartSessionId');
    if (sessionId) {
      config.headers['x-session-id'] = sessionId;
    }
  }
  
  // Add admin token to admin requests
  const adminToken = localStorage.getItem('adminToken');
  if (adminToken) {
    config.headers.Authorization = `Bearer ${adminToken}`;
  }
  
  return config;
});

export default api;
