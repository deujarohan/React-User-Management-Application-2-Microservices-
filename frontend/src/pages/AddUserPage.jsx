/**
 * pages/AddUserPage.jsx
 * =====================
 * Page for creating a new user record.
 *
 * Flow:
 *  1. Renders the shared <UserForm> component with empty initial data
 *  2. On submit, sends a POST /api/users request via Axios
 *  3. On success, shows a success alert and offers navigation shortcuts
 *  4. On error, passes the server error message to the form
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import Layout from '../components/Layout';
import UserForm from '../components/UserForm';
import './FormPage.css';

const AddUserPage = () => {
  // ── State ───────────────────────────────────────────────────
  const [isLoading,     setIsLoading]     = useState(false);
  const [serverError,   setServerError]   = useState('');
  const [serverSuccess, setServerSuccess] = useState('');
  const [createdUser,   setCreatedUser]   = useState(null);

  const navigate = useNavigate();

  // ── Submit handler ──────────────────────────────────────────
  /**
   * handleSubmit(formData)
   * Called by <UserForm> when all client-side validation passes.
   * Sends a POST request and handles the response.
   *
   * @param {object} formData – validated form fields
   */
  const handleSubmit = async (formData) => {
    setIsLoading(true);
    setServerError('');
    setServerSuccess('');

    try {
      /**
       * POST /api/users
       * HTTP method: POST → CREATE semantics (REST)
       * Axios serialises `formData` as JSON in the request body.
       * The JWT Bearer token is automatically attached by the
       * request interceptor in utils/api.js.
       */
      const { data } = await api.post('/users', formData);

      // Store the returned user so we can offer an "edit" shortcut
      setCreatedUser(data);
      setServerSuccess(
        `✓ User "${data.firstName} ${data.lastName}" was created successfully!`
      );

      // Scroll to top to show success message
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      // Surface server validation errors or generic message
      const msg = err.response?.data?.message || 'Failed to create user.';
      const detail = err.response?.data?.errors?.join(' · ');
      setServerError(detail ? `${msg} ${detail}` : msg);
    } finally {
      setIsLoading(false);
    }
  };

  // =============================================================
  //  RENDER
  // =============================================================
  return (
    <Layout
      pageTitle="Add New User"
      actions={
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => navigate('/users')}
        >
          ← Back to Directory
        </button>
      }
    >
      <div className="form-page">
        {/* ── Left: form panel ─────────────────────────────── */}
        <div className="form-panel card">
          <div className="form-panel-header">
            <div className="form-panel-icon">➕</div>
            <div>
              <h2 className="form-panel-title">Create User</h2>
              <p className="form-panel-desc">
                Fill in the details below to add a new user to the database.
              </p>
            </div>
          </div>

          <div className="divider" />

          {/* Success state – show shortcuts after creation */}
          {createdUser ? (
            <div className="post-submit">
              <div className="alert alert-success">
                <span>🎉</span>
                User <strong>{createdUser.firstName} {createdUser.lastName}</strong> created!
              </div>

              <div className="post-submit-actions">
                <button
                  className="btn btn-primary"
                  onClick={() => navigate(`/edit/${createdUser._id}`)}
                >
                  ✏ Edit this User
                </button>
                <button
                  className="btn btn-teal"
                  onClick={() => {
                    setCreatedUser(null);
                    setServerSuccess('');
                  }}
                >
                  ➕ Add Another
                </button>
                <button
                  className="btn btn-ghost"
                  onClick={() => navigate('/users')}
                >
                  📋 View Directory
                </button>
              </div>
            </div>
          ) : (
            // Normal form
            <UserForm
              onSubmit={handleSubmit}
              submitLabel="Create User"
              isLoading={isLoading}
              serverError={serverError}
              serverSuccess={serverSuccess}
            />
          )}
        </div>

        {/* ── Right: tips panel ────────────────────────────── */}
        <aside className="tips-panel">
          <div className="tips-card card">
            <h3 className="tips-title">📌 Tips</h3>
            <ul className="tips-list">
              <li>All fields marked with <strong>*</strong> are required.</li>
              <li>Email must be unique – duplicate emails will be rejected.</li>
              <li>Date of birth must be in the past.</li>
              <li>Address 2 and Notes are optional.</li>
              <li>Use the postal code format for your selected country.</li>
            </ul>
          </div>

          <div className="tips-card card">
            <h3 className="tips-title">🔗 Quick Links</h3>
            <div className="quick-links">
              <button className="btn btn-ghost w-full" onClick={() => navigate('/users')}>
                📋 User Directory
              </button>
            </div>
          </div>
        </aside>
      </div>
    </Layout>
  );
};

export default AddUserPage;
