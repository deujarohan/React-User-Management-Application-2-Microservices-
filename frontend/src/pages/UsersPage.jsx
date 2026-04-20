/**
 * pages/UsersPage.jsx
 * ===================
 * Main data display page – renders all users in an AG Grid table.
 *
 * Features:
 *   • AG Grid community edition with custom dark theme
 *   • Server-side data fetch via Axios on mount
 *   • Quick-filter search bar (client-side filtering within loaded data)
 *   • Click a row → navigate to /edit/:id
 *   • Stats cards (total users, newest user, countries)
 *   • Responsive pagination controls
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { AgGridReact } from 'ag-grid-react';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';

import api from '../utils/api';
import Layout from '../components/Layout';
import './UsersPage.css';

// ── Utility: format a date string as "Jan 15, 1990" ──────────
const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-CA', {
    year: 'numeric', month: 'short', day: 'numeric',
  });
};

// ── Action buttons cell renderer ──────────────────────────────
/**
 * ActionsCellRenderer
 * Custom AG Grid cell renderer that shows an "Edit" button.
 * When clicked, it navigates to /edit/:id using React Router.
 *
 * NOTE: We use a plain <button> here because AG Grid cell renderers
 * are not full React components with Router context; we pass
 * the navigate function via gridOptions.context.
 */
const ActionsCellRenderer = ({ data, context }) => (
  <div className="cell-actions">
    <button
      className="btn btn-ghost btn-sm"
      onClick={(e) => {
        e.stopPropagation(); // prevent row-click from firing
        context.navigate(`/edit/${data._id}`);
      }}
    >
      ✏ Edit
    </button>
  </div>
);

// =============================================================
//  COLUMN DEFINITIONS
//  Each object defines one column in the AG Grid.
// =============================================================
const buildColumnDefs = () => [
  {
    headerName: 'Name',
    field: 'fullName',            // virtual field from Mongoose
    // If fullName isn't populated, build it from parts
    valueGetter: (p) =>
      p.data ? `${p.data.firstName} ${p.data.lastName}` : '',
    flex: 1.5,
    minWidth: 160,
    cellClass: 'cell-name',
    pinned: 'left',               // keep Name visible when scrolling right
  },
  {
    headerName: 'Email',
    field: 'email',
    flex: 2,
    minWidth: 200,
    cellClass: 'cell-email',
  },
  {
    headerName: 'Phone',
    field: 'phone',
    flex: 1,
    minWidth: 140,
  },
  {
    headerName: 'City',
    field: 'city',
    flex: 1,
    minWidth: 120,
  },
  {
    headerName: 'Country',
    field: 'country',
    flex: 1,
    minWidth: 110,
    cellRenderer: ({ value }) => (
      <span className="badge badge-accent">{value}</span>
    ),
  },
  {
    headerName: 'Date of Birth',
    field: 'dateOfBirth',
    valueFormatter: ({ value }) => formatDate(value),
    flex: 1,
    minWidth: 130,
  },
  {
    headerName: 'Created',
    field: 'createdAt',
    valueFormatter: ({ value }) => formatDate(value),
    flex: 1,
    minWidth: 120,
    sort: 'desc',                  // default sort: newest first
  },
  {
    headerName: 'Actions',
    field: '_id',
    cellRenderer: ActionsCellRenderer,  // custom button renderer
    sortable: false,
    filter: false,
    flex: 0.8,
    minWidth: 100,
    pinned: 'right',
  },
];

// =============================================================
//  STATS CARD
// =============================================================
const StatCard = ({ icon, label, value, sub }) => (
  <div className="stat-card">
    <div className="stat-card-icon">{icon}</div>
    <div className="stat-card-body">
      <div className="stat-card-value">{value}</div>
      <div className="stat-card-label">{label}</div>
      {sub && <div className="stat-card-sub">{sub}</div>}
    </div>
  </div>
);

// =============================================================
//  PAGE COMPONENT
// =============================================================
const UsersPage = () => {
  // ── State ───────────────────────────────────────────────────
  const [users,    setUsers]    = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState('');
  const [search,   setSearch]   = useState('');
  const [total,    setTotal]    = useState(0);

  const gridRef  = useRef();
  const navigate = useNavigate();

  // ── Fetch users from the backend ────────────────────────────
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      /**
       * GET /api/users
       * Returns { users: [...], pagination: { total, page, pages, limit } }
       * Axios automatically attaches the JWT via the request interceptor
       * defined in utils/api.js.
       */
      const { data } = await api.get('/users', { params: { limit: 500 } });
      setUsers(data.users);
      setTotal(data.pagination.total);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load users.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch on mount
  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  // ── AG Grid quick-filter (client-side) ──────────────────────
  const handleSearch = (e) => {
    setSearch(e.target.value);
    gridRef.current?.api?.setGridOption('quickFilterText', e.target.value);
  };

  // ── Derive stats from loaded data ───────────────────────────
  const countries = [...new Set(users.map((u) => u.country))].length;
  const newestUser = users.length
    ? users.reduce((a, b) =>
        new Date(a.createdAt) > new Date(b.createdAt) ? a : b
      )
    : null;

  // =============================================================
  //  RENDER
  // =============================================================
  return (
    <Layout
      userCount={total}
      pageTitle="User Directory"
      actions={
        <button
          className="btn btn-primary btn-sm"
          onClick={() => navigate('/add')}
        >
          + Add User
        </button>
      }
    >
      <div className="users-page">

        {/* ── Stats cards ───────────────────────────────────── */}
        <div className="stats-row">
          <StatCard
            icon="👥"
            label="Total Users"
            value={total}
            sub="in database"
          />
          <StatCard
            icon="🌍"
            label="Countries"
            value={countries}
            sub="represented"
          />
          <StatCard
            icon="🆕"
            label="Latest User"
            value={newestUser ? `${newestUser.firstName} ${newestUser.lastName}` : '—'}
            sub={newestUser ? formatDate(newestUser.createdAt) : ''}
          />
        </div>

        {/* ── Toolbar: search + refresh ─────────────────────── */}
        <div className="grid-toolbar">
          <div className="search-wrapper">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              className="form-input search-input"
              placeholder="Search users by any field…"
              value={search}
              onChange={handleSearch}
            />
            {search && (
              <button
                className="search-clear"
                onClick={() => { setSearch(''); gridRef.current?.api?.setGridOption('quickFilterText', ''); }}
              >
                ✕
              </button>
            )}
          </div>

          <button
            className="btn btn-ghost btn-sm"
            onClick={fetchUsers}
            disabled={loading}
            title="Refresh data"
          >
            {loading ? '⏳' : '↻'} Refresh
          </button>
        </div>

        {/* ── Error message ─────────────────────────────────── */}
        {error && (
          <div className="alert alert-error">
            <span>⚠</span> {error}
            <button className="btn btn-ghost btn-sm" onClick={fetchUsers}>
              Retry
            </button>
          </div>
        )}

        {/* ── AG Grid ───────────────────────────────────────── */}
        <div className="grid-container ag-theme-alpine-dark">
          {loading && !users.length ? (
            <div className="loading-container">
              <div className="spinner" />
              <p>Loading users…</p>
            </div>
          ) : (
            <AgGridReact
              ref={gridRef}
              rowData={users}
              columnDefs={buildColumnDefs()}
              defaultColDef={{
                sortable: true,
                filter: true,
                resizable: true,
              }}
              pagination={true}
              paginationPageSize={15}
              paginationPageSizeSelector={[10, 15, 25, 50]}
              animateRows={true}
              rowSelection="single"
              onRowClicked={(e) => navigate(`/edit/${e.data._id}`)}
              /* Pass navigate via context so cell renderers can use it */
              context={{ navigate }}
              overlayNoRowsTemplate={
                '<div class="no-rows">No users found. Add one above!</div>'
              }
              suppressCellFocus={true}
              rowHeight={48}
              headerHeight={44}
            />
          )}
        </div>

        {/* ── Row count ─────────────────────────────────────── */}
        {!loading && (
          <p className="grid-row-count">
            Showing {users.length} of {total} users
            {search && ` · filtered by "${search}"`}
          </p>
        )}
      </div>
    </Layout>
  );
};

export default UsersPage;
