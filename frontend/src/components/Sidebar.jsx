/**
 * components/Sidebar.jsx
 * ======================
 * Persistent left-sidebar navigation shown on all protected pages.
 *
 * Features:
 *  • Logo / brand mark
 *  • Navigation links with active-state highlighting
 *  • Logged-in user info + logout button
 *  • Animated hover states and accent glow on active link
 */

import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../utils/api";
import "./Sidebar.css";

// ── Icon SVGs (inline to avoid external icon library dependency) ──
const Icons = {
  Users: () => (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  Plus: () => (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  ),
  Grid: () => (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="3" width="7" height="7" />
      <rect x="14" y="3" width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" />
      <rect x="3" y="14" width="7" height="7" />
    </svg>
  ),
  LogOut: () => (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  ),
  Database: () => (
    <svg
      width="24"
      height="24"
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
  ),
};

// Navigation items definition
const NAV_ITEMS = [
  { to: "/users", label: "User Directory", Icon: Icons.Grid },
  { to: "/add", label: "Add User", Icon: Icons.Plus },
];

/**
 * Sidebar component
 * @param {number} userCount – total user count shown in the sidebar badge
 */
const Sidebar = ({ userCount = 0 }) => {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  /**
   * handleLogout
   * Calls the backend logout endpoint (optional, since JWT is stateless),
   * then clears local auth state and navigates to /login.
   */
  const handleLogout = async () => {
    try {
      await api.post("/auth/logout"); // best practice: inform the server
    } catch {
      // Ignore network errors – we still want to log out locally
    }
    logout(); // clears localStorage + React state
    navigate("/login"); // redirect to login page
  };

  return (
    <aside className="sidebar">
      {/* ── Brand / Logo ─────────────────────────────────── */}
      <div className="sidebar-brand">
        <div className="brand-icon">
          <Icons.Database />
        </div>
        <div className="brand-text">
          <span className="brand-name">UserWeb</span>
          <span className="brand-sub">Management System</span>
        </div>
      </div>

      {/* ── Stats Strip ──────────────────────────────────── */}
      <div className="sidebar-stats">
        <div className="stat-item">
          <span className="stat-value">{userCount}</span>
          <span className="stat-label">Total Users</span>
        </div>
        <div className="stat-divider" />
        <div className="stat-item">
          <span className="stat-value accent">Live</span>
          <span className="stat-label">Database</span>
        </div>
      </div>

      {/* ── Navigation Links ─────────────────────────────── */}
      <nav className="sidebar-nav">
        <p className="nav-section-label">Navigation</p>
        {NAV_ITEMS.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `nav-link ${isActive ? "nav-link--active" : ""}`
            }
          >
            <span className="nav-icon">
              <Icon />
            </span>
            <span className="nav-label">{label}</span>
            {/* Active indicator bar */}
            <span className="nav-active-bar" />
          </NavLink>
        ))}
      </nav>

      {/* ── Footer / User Info ───────────────────────────── */}
      <div className="sidebar-footer">
        <div className="admin-info">
          <div className="admin-avatar">
            {admin?.username?.[0]?.toUpperCase() || "A"}
          </div>
          <div className="admin-meta">
            <span className="admin-name">{admin?.username || "Admin"}</span>
            <span className="admin-role">Administrator</span>
          </div>
        </div>
        <button
          className="logout-btn"
          onClick={handleLogout}
          title="Log out"
          aria-label="Log out"
        >
          <Icons.LogOut />
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
