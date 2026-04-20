/**
 * pages/LoginPage.jsx
 * ===================
 * Public login page. Users enter credentials here; on success the JWT
 * is stored via AuthContext.login() and they are redirected to /users.
 *
 * Features:
 *   • Animated background orbs
 *   • Client-side validation with inline errors
 *   • Axios POST to /api/auth/login
 *   • Loading state on the submit button
 *   • Demo credential hint
 */

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import "./LoginPage.css";

const LoginPage = () => {
  // ── State ───────────────────────────────────────────────────
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  // ── Hooks ───────────────────────────────────────────────────
  const { login } = useAuth();
  const navigate = useNavigate();

  // ── Submit handler ──────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Basic client-side validation
    if (!username.trim() || !password.trim()) {
      setError("Please enter both username and password.");
      return;
    }

    setLoading(true);
    try {
      /**
       * POST /api/auth/login
       * Axios sends JSON body; the backend responds with { token, admin }
       * We use the base URL from environment variable or fall back to localhost
       */
      const baseURL =
        process.env.REACT_APP_API_URL || "http://localhost:5000/api";
      const { data } = await axios.post(`${baseURL}/auth/login`, {
        username: username.trim(),
        password,
      });

      // Persist token & admin info via AuthContext
      login(data.token, data.admin);

      // Navigate to the main user grid
      navigate("/users");
    } catch (err) {
      // Show the server error message, or a generic fallback
      setError(
        err.response?.data?.message || "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // ── Fill demo credentials ───────────────────────────────────
  const fillDemo = () => {
    setUsername("admin");
    setPassword("admin123");
    setError("");
  };

  // =============================================================
  //  RENDER
  // =============================================================
  return (
    <div className="login-page">
      {/* ── Animated background ─────────────────────────────── */}
      <div className="login-bg">
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />
      </div>

      {/* ── Login card ──────────────────────────────────────── */}
      <div className="login-card">
        {/* Brand header */}
        <div className="login-brand">
          <div className="login-logo">
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <ellipse cx="12" cy="5" rx="9" ry="3" />
              <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
              <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
            </svg>
          </div>
          <div>
            <h1 className="login-title">UserWeb</h1>
            <p className="login-subtitle">Management System</p>
          </div>
        </div>

        {/* Heading */}
        <div className="login-heading">
          <h2>Welcome back</h2>
          <p>Sign in to access the admin panel</p>
        </div>

        {/* Error alert */}
        {error && (
          <div className="alert alert-error" role="alert">
            <span>⚠</span> {error}
          </div>
        )}

        {/* Form */}
        <form className="login-form" onSubmit={handleSubmit} noValidate>
          {/* Username */}
          <div className="form-group">
            <label className="form-label" htmlFor="username">
              Username
            </label>
            <div className="input-wrapper">
              <span className="input-icon">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </span>
              <input
                id="username"
                type="text"
                className="form-input login-input"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                autoComplete="username"
                autoFocus
              />
            </div>
          </div>

          {/* Password */}
          <div className="form-group">
            <label className="form-label" htmlFor="password">
              Password
            </label>
            <div className="input-wrapper">
              <span className="input-icon">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </span>
              <input
                id="password"
                type={showPass ? "text" : "password"}
                className="form-input login-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
              />
              {/* Show/hide password toggle */}
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPass((p) => !p)}
                aria-label={showPass ? "Hide password" : "Show password"}
              >
                {showPass ? "🙈" : "👁"}
              </button>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="btn btn-primary login-submit"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="btn-spinner" />
                Signing in…
              </>
            ) : (
              "Sign In →"
            )}
          </button>
        </form>

        {/* Demo credentials hint */}
        <div className="login-demo">
          <p>Demo credentials:</p>
          <button className="demo-fill-btn" onClick={fillDemo} type="button">
            Use <strong>admin</strong> / <strong>admin123</strong>
          </button>
        </div>
      </div>

      {/* ── Footer ──────────────────────────────────────────── */}
      <p className="login-footer">
        UserWeb © 2024 · Full-Stack MERN Application
      </p>
    </div>
  );
};

export default LoginPage;
