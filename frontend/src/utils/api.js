/**
 * utils/api.js
 * ============
 * Centralised Axios instance for all HTTP requests to the backend.
 *
 * Why a custom instance?
 *  • Sets a base URL once so components never hard-code it
 *  • Request interceptor automatically attaches the JWT Authorization header
 *  • Response interceptor handles 401 (token expired) globally
 *
 * Usage:
 *   import api from '../utils/api';
 *   const { data } = await api.get('/users');
 *   const { data } = await api.post('/users', payload);
 *   const { data } = await api.put(`/users/${id}`, payload);
 *   const { data } = await api.delete(`/users/${id}`);
 */

import axios from 'axios';

// ── Create the Axios instance ─────────────────────────────────
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000, // 15 second timeout
});

// =============================================================
//  REQUEST INTERCEPTOR
//  Runs before every outgoing request.
//  Reads the JWT from localStorage and attaches it to the
//  Authorization header as a Bearer token.
// =============================================================
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('uv_token'); // 'uv_' prefix = UserVerse
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    // Network-level errors before the request was sent
    return Promise.reject(error);
  }
);

// =============================================================
//  RESPONSE INTERCEPTOR
//  Runs after every incoming response.
//  If the server returns 401 (Unauthorized / token expired),
//  clear local auth state and redirect to the login page.
// =============================================================
api.interceptors.response.use(
  (response) => response, // pass successful responses through unchanged

  (error) => {
    if (error.response?.status === 401) {
      // Token is invalid or expired – force re-login
      localStorage.removeItem('uv_token');
      localStorage.removeItem('uv_admin');

      // Only redirect if we're not already on the login page
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
