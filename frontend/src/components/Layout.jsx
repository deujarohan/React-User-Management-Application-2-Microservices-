/**
 * components/Layout.jsx
 * =====================
 * Shell layout for all authenticated pages.
 * Renders the Sidebar on the left and the page content on the right.
 *
 * Props:
 *   children    – the page component to render in the main area
 *   userCount   – passed down to Sidebar for the stats strip
 *   pageTitle   – optional heading shown in the top bar
 *   actions     – optional JSX rendered in the top-bar right slot
 */

import React from 'react';
import Sidebar from './Sidebar';
import './Layout.css';

const Layout = ({ children, userCount = 0, pageTitle, actions }) => {
  return (
    <div className="layout">
      {/* Left sidebar navigation */}
      <Sidebar userCount={userCount} />

      {/* Main content area */}
      <div className="layout-main">
        {/* Top bar */}
        {(pageTitle || actions) && (
          <header className="layout-topbar">
            <div className="topbar-left">
              {pageTitle && (
                <h1 className="topbar-title">{pageTitle}</h1>
              )}
            </div>
            {actions && (
              <div className="topbar-actions">{actions}</div>
            )}
          </header>
        )}

        {/* Page content */}
        <main className="layout-content page-enter">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
