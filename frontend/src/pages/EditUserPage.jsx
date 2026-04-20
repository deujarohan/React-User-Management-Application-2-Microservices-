/**
 * pages/EditUserPage.jsx
 * ======================
 * Page for editing an existing user record, with a delete button.
 *
 * Flow:
 *  1. Extracts the user :id from the URL via useParams()
 *  2. Fetches the user with GET /api/users/:id on mount
 *  3. Pre-populates <UserForm> with existing data
 *  4. On submit, sends PUT /api/users/:id (HTTP UPDATE semantics)
 *  5. Delete button sends DELETE /api/users/:id with confirmation dialog
 *  6. After delete, navigates back to /users
 */

import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import Layout from '../components/Layout';
import UserForm from '../components/UserForm';
import './FormPage.css';
import './EditUserPage.css';

const EditUserPage = () => {
  // ── Extract :id from /edit/:id URL ─────────────────────────
  const { id } = useParams();
  const navigate = useNavigate();

  // ── State ───────────────────────────────────────────────────
  const [user,          setUser]          = useState(null);
  const [fetchLoading,  setFetchLoading]  = useState(true);
  const [fetchError,    setFetchError]    = useState('');
  const [isLoading,     setIsLoading]     = useState(false);
  const [serverError,   setServerError]   = useState('');
  const [serverSuccess, setServerSuccess] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteLoading,   setDeleteLoading]   = useState(false);

  // ── Fetch user by ID ────────────────────────────────────────
  /**
   * fetchUser()
   * GET /api/users/:id
   * HTTP method: GET → READ semantics (REST)
   */
  const fetchUser = useCallback(async () => {
    setFetchLoading(true);
    setFetchError('');
    try {
      const { data } = await api.get(`/users/${id}`);
      setUser(data);
    } catch (err) {
      if (err.response?.status === 404) {
        setFetchError('User not found. They may have been deleted.');
      } else {
        setFetchError(err.response?.data?.message || 'Failed to load user.');
      }
    } finally {
      setFetchLoading(false);
    }
  }, [id]);

  // Run on mount and whenever the id in the URL changes
  useEffect(() => { fetchUser(); }, [fetchUser]);

  // ── Update handler ──────────────────────────────────────────
  /**
   * handleSubmit(formData)
   * PUT /api/users/:id
   * HTTP method: PUT → UPDATE / REPLACE semantics (REST)
   */
  const handleSubmit = async (formData) => {
    setIsLoading(true);
    setServerError('');
    setServerSuccess('');

    try {
      const { data } = await api.put(`/users/${id}`, formData);
      setUser(data); // update local state with the fresh data from the server
      setServerSuccess(`✓ "${data.firstName} ${data.lastName}" updated successfully!`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      const msg    = err.response?.data?.message || 'Failed to update user.';
      const detail = err.response?.data?.errors?.join(' · ');
      setServerError(detail ? `${msg} ${detail}` : msg);
    } finally {
      setIsLoading(false);
    }
  };

  // ── Delete handler ──────────────────────────────────────────
  /**
   * handleDelete()
   * DELETE /api/users/:id
   * HTTP method: DELETE → DESTROY semantics (REST)
   * Called only after the user confirms the modal dialog.
   */
  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      await api.delete(`/users/${id}`);
      // Redirect to the directory after successful deletion
      navigate('/users', {
        state: { deletedName: `${user.firstName} ${user.lastName}` },
      });
    } catch (err) {
      setServerError(err.response?.data?.message || 'Failed to delete user.');
      setShowDeleteModal(false);
    } finally {
      setDeleteLoading(false);
    }
  };

  // =============================================================
  //  RENDER STATES
  // =============================================================

  // Loading state
  if (fetchLoading) {
    return (
      <Layout pageTitle="Edit User">
        <div className="loading-container" style={{ minHeight: 400 }}>
          <div className="spinner" />
          <p>Loading user data…</p>
        </div>
      </Layout>
    );
  }

  // Error state (user not found, network error, etc.)
  if (fetchError) {
    return (
      <Layout pageTitle="Edit User">
        <div className="form-page">
          <div className="form-panel card">
            <div className="alert alert-error">{fetchError}</div>
            <div style={{ marginTop: 20 }}>
              <button className="btn btn-ghost" onClick={() => navigate('/users')}>
                ← Back to Directory
              </button>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  // =============================================================
  //  MAIN RENDER
  // =============================================================
  return (
    <Layout
      pageTitle={`Edit: ${user?.firstName} ${user?.lastName}`}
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
            {/* User avatar */}
            <div className="edit-avatar">
              {user?.firstName?.[0]?.toUpperCase()}
              {user?.lastName?.[0]?.toUpperCase()}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <h2 className="form-panel-title">
                {user?.firstName} {user?.lastName}
              </h2>
              <p className="form-panel-desc">{user?.email}</p>
            </div>

            {/* DELETE BUTTON – prominent, on the right */}
            <button
              className="btn btn-danger btn-sm delete-trigger"
              onClick={() => setShowDeleteModal(true)}
              title="Delete this user"
            >
              🗑 Delete
            </button>
          </div>

          {/* User metadata strip */}
          <div className="user-meta-strip">
            <span className="meta-item">
              <span className="meta-label">ID</span>
              <span className="meta-value mono">{user?._id}</span>
            </span>
            <span className="meta-item">
              <span className="meta-label">Created</span>
              <span className="meta-value">
                {new Date(user?.createdAt).toLocaleDateString('en-CA', {
                  year: 'numeric', month: 'short', day: 'numeric'
                })}
              </span>
            </span>
            <span className="meta-item">
              <span className="meta-label">Updated</span>
              <span className="meta-value">
                {new Date(user?.updatedAt).toLocaleDateString('en-CA', {
                  year: 'numeric', month: 'short', day: 'numeric'
                })}
              </span>
            </span>
          </div>

          <div className="divider" />

          {/* The edit form – pre-populated with current user data */}
          <UserForm
            initialData={user}
            onSubmit={handleSubmit}
            submitLabel="Save Changes"
            isLoading={isLoading}
            serverError={serverError}
            serverSuccess={serverSuccess}
          />
        </div>

        {/* ── Right: info panel ────────────────────────────── */}
        <aside className="tips-panel">
          <div className="tips-card card">
            <h3 className="tips-title">ℹ Info</h3>
            <ul className="tips-list">
              <li>Changes are saved immediately on submit.</li>
              <li>Email must remain unique across all users.</li>
              <li>Deletion is permanent and cannot be undone.</li>
            </ul>
          </div>

          <div className="tips-card card danger-zone-card">
            <h3 className="tips-title danger-title">⚠ Danger Zone</h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 12 }}>
              Deleting a user permanently removes all their data from the database.
            </p>
            <button
              className="btn btn-danger w-full"
              onClick={() => setShowDeleteModal(true)}
            >
              🗑 Delete User
            </button>
          </div>
        </aside>
      </div>

      {/* ══════════════════════════════════════════════════════════
          DELETE CONFIRMATION MODAL
      ══════════════════════════════════════════════════════════ */}
      {showDeleteModal && (
        <div className="modal-backdrop" onClick={() => !deleteLoading && setShowDeleteModal(false)}>
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="modal-icon">🗑</div>
            <h3 className="modal-title">Delete User?</h3>
            <p className="modal-body">
              You are about to permanently delete{' '}
              <strong>{user?.firstName} {user?.lastName}</strong>.
              This action <strong>cannot be undone</strong>.
            </p>
            <div className="modal-actions">
              <button
                className="btn btn-ghost"
                onClick={() => setShowDeleteModal(false)}
                disabled={deleteLoading}
              >
                Cancel
              </button>
              <button
                className="btn btn-danger"
                onClick={handleDelete}
                disabled={deleteLoading}
              >
                {deleteLoading ? (
                  <><span className="btn-spinner" /> Deleting…</>
                ) : (
                  '🗑 Yes, Delete'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default EditUserPage;
