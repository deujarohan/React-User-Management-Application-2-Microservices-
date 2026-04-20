/**
 * context/AuthContext.jsx
 * =======================
 * React Context for authentication state.
 *
 * Provides:
 *   • admin      – the logged-in admin object (or null)
 *   • token      – the JWT string (or null)
 *   • isAuth     – boolean convenience flag
 *   • login()    – persist token + admin to state & localStorage
 *   • logout()   – clear state & localStorage
 *
 * Any component in the tree can access auth state via:
 *   import { useAuth } from '../context/AuthContext';
 *   const { admin, isAuth, login, logout } = useAuth();
 */

import React, { createContext, useContext, useState, useCallback } from 'react';

// Create the context object
const AuthContext = createContext(null);

// =============================================================
//  PROVIDER COMPONENT
// =============================================================
export const AuthProvider = ({ children }) => {
  /**
   * Initialise state from localStorage so the user stays logged in
   * across page refreshes.  We wrap in try/catch in case localStorage
   * is unavailable (e.g. private browsing in some browsers).
   */
  const [token, setToken] = useState(() => {
    try { return localStorage.getItem('uv_token') || null; }
    catch { return null; }
  });

  const [admin, setAdmin] = useState(() => {
    try {
      const stored = localStorage.getItem('uv_admin');
      return stored ? JSON.parse(stored) : null;
    } catch { return null; }
  });

  // Derived boolean – true when a valid token is present
  const isAuth = Boolean(token);

  // ── login ───────────────────────────────────────────────────
  /**
   * Called by the Login page after a successful POST /api/auth/login.
   * @param {string} newToken – the JWT from the server response
   * @param {object} adminData – { id, username } from the server response
   */
  const login = useCallback((newToken, adminData) => {
    // Persist to localStorage so the session survives a refresh
    localStorage.setItem('uv_token', newToken);
    localStorage.setItem('uv_admin', JSON.stringify(adminData));

    // Update React state (triggers re-render of consumers)
    setToken(newToken);
    setAdmin(adminData);
  }, []);

  // ── logout ──────────────────────────────────────────────────
  /**
   * Clears all auth state.  The Axios interceptor in utils/api.js
   * will also call this (indirectly via redirect) on 401 responses.
   */
  const logout = useCallback(() => {
    localStorage.removeItem('uv_token');
    localStorage.removeItem('uv_admin');
    setToken(null);
    setAdmin(null);
  }, []);

  // Provide value to all children
  return (
    <AuthContext.Provider value={{ admin, token, isAuth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// =============================================================
//  CUSTOM HOOK  –  convenience wrapper around useContext
// =============================================================
/**
 * useAuth()
 * Returns the authentication context value.
 * Must be called inside a component wrapped by <AuthProvider>.
 */
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};

export default AuthContext;
