/**
 * App.jsx
 * =======
 * Root component of the UserWeb React application.
 *
 * Responsibilities:
 *  1. Wraps the entire app in AuthProvider (global auth state)
 *  2. Sets up React Router with three main pages:
 *       /login   → LoginPage    (public – redirects to /users if already authed)
 *       /users   → UsersPage    (protected – main data grid)
 *       /add     → AddUserPage  (protected – add new user form)
 *       /edit/:id→ EditUserPage (protected – edit / delete form)
 *  3. PrivateRoute guards redirect unauthenticated users to /login
 */

import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

// Context
import { AuthProvider, useAuth } from "./context/AuthContext";

// Pages
import LoginPage from "./pages/LoginPage";
import UsersPage from "./pages/UsersPage";
import AddUserPage from "./pages/AddUserPage";
import EditUserPage from "./pages/EditUserPage";

// Global styles
import "./styles/global.css";

// =============================================================
//  PRIVATE ROUTE GUARD
//  Renders children only when the user is authenticated.
//  Otherwise redirects to /login, preserving the intended URL.
// =============================================================
const PrivateRoute = ({ children }) => {
  const { isAuth } = useAuth();
  return isAuth ? children : <Navigate to="/login" replace />;
};

// =============================================================
//  PUBLIC ROUTE GUARD
//  Redirects already-authenticated users away from /login.
// =============================================================
const PublicRoute = ({ children }) => {
  const { isAuth } = useAuth();
  return isAuth ? <Navigate to="/users" replace /> : children;
};

// =============================================================
//  APP ROUTES
// =============================================================
const AppRoutes = () => (
  <Routes>
    {/* Default → redirect to login */}
    <Route path="/" element={<Navigate to="/login" replace />} />

    {/* Public: Login page */}
    <Route
      path="/login"
      element={
        <PublicRoute>
          <LoginPage />
        </PublicRoute>
      }
    />

    {/* Protected: User list (AG Grid) */}
    <Route
      path="/users"
      element={
        <PrivateRoute>
          <UsersPage />
        </PrivateRoute>
      }
    />

    {/* Protected: Add user form */}
    <Route
      path="/add"
      element={
        <PrivateRoute>
          <AddUserPage />
        </PrivateRoute>
      }
    />

    {/* Protected: Edit user form (with delete) */}
    <Route
      path="/edit/:id"
      element={
        <PrivateRoute>
          <EditUserPage />
        </PrivateRoute>
      }
    />

    {/* 404 catch-all */}
    <Route path="*" element={<Navigate to="/users" replace />} />
  </Routes>
);

// =============================================================
//  ROOT APP
// =============================================================
const App = () => (
  <AuthProvider>
    <Router>
      <AppRoutes />
    </Router>
  </AuthProvider>
);

export default App;
