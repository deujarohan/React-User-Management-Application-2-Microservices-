# User Web – Full-Stack MERN CRUD Application

> **Author:** Rohan Deuja  
> **CNumber:** C0957767
> **Course:** Full-Stack JavaScript Development  
> **Stack:** MongoDB · Express · React · Node.js (MERN)

---

## Planning Checklist

### Backend Tasks

- [x] Initialize Node.js project with `package.json`
- [x] Install Express, Mongoose, JWT, bcryptjs, cors, dotenv
- [x] Create `index.js` entry point with full header comment block
- [x] Connect to MongoDB via Mongoose
- [x] Define `User` Mongoose schema with all required fields
- [x] Define `Admin` Mongoose schema with bcrypt password hashing
- [x] Create REST API routes:
  - [x] `POST   /api/auth/login` – authenticate admin, return JWT
  - [x] `POST   /api/auth/logout` – logout endpoint
  - [x] `GET    /api/users` – list all users (paginated)
  - [x] `POST   /api/users` – create user
  - [x] `GET    /api/users/:id` – get single user
  - [x] `PUT    /api/users/:id` – update user
  - [x] `DELETE /api/users/:id` – delete user
- [x] JWT middleware (`protect`) to guard private routes
- [x] Global error handler and 404 handler
- [x] Database seeder with 30 random users + admin account
- [x] `.env` file for environment variables

### Frontend Tasks

- [x] Initialize React project with Create React App
- [x] Install React Router v6, Axios, AG Grid, Evergreen UI
- [x] Set up global CSS design system (variables, typography, utilities)
- [x] Create `AuthContext` for global JWT/auth state management
- [x] Create centralized Axios instance (`utils/api.js`) with interceptors
- [x] Build `App.jsx` with protected/public route guards
- [x] **Page 1 – Login:** Animated login page with JWT auth
- [x] **Page 2 – User Directory:** AG Grid data table with search/filter
- [x] **Page 3 – Add User:** Form to create new users via `POST`
- [x] **Page 4 – Edit User:** Pre-populated form to update via `PUT`
- [x] Delete button on edit page with confirmation modal (`DELETE`)
- [x] Shared `UserForm` component (reused by Add + Edit pages)
- [x] `Sidebar` navigation component with active-link highlighting
- [x] `Layout` shell component wrapping all protected pages
- [x] Client-side form validation with inline error messages
- [x] Loading states and error/success alerts throughout

### Design & Polish

- [x] Custom dark theme with CSS variables
- [x] Animated background orbs on login page
- [x] Responsive layout (sidebar collapses on mobile)
- [x] AG Grid styled to match dark theme
- [x] Custom fonts: Syne (display) + DM Sans (body)
- [x] Smooth page enter animations
- [x] Hover states, glow effects, gradient buttons

### Documentation

- [x] Header comment block in `index.js` with name and CNumber
- [x] JSDoc comments on all routes, models, middleware, and components
- [x] This README with planning checklist and user manual
- [x] `.env.example` file for environment setup

---

## 🗂 Project Structure

```
userverse/
├── backend/
│   ├── index.js              # Express entry point (main server file)
│   ├── package.json
│   ├── seed.js               # Database seeder (run once to populate DB)
│   ├── .env                  # Environment variables
│   ├── models/
│   │   ├── User.js           # Mongoose User schema + model
│   │   └── Admin.js          # Mongoose Admin schema + model
│   ├── routes/
│   │   ├── users.js          # CRUD routes: GET/POST/PUT/DELETE /users
│   │   └── auth.js           # Auth routes: POST /auth/login
│   └── middleware/
│       └── auth.js           # JWT protect middleware
│
└── frontend/
    ├── package.json
    ├── public/
    │   └── index.html        # HTML shell with Google Fonts
    └── src/
        ├── index.js          # React entry point
        ├── App.jsx           # Root component + routing
        ├── context/
        │   └── AuthContext.jsx   # Global auth state (login/logout)
        ├── utils/
        │   └── api.js            # Axios instance with JWT interceptors
        ├── components/
        │   ├── Sidebar.jsx       # Left navigation panel
        │   ├── Sidebar.css
        │   ├── Layout.jsx        # Shell layout (sidebar + topbar + content)
        │   ├── Layout.css
        │   ├── UserForm.jsx      # Reusable user data form
        │   └── UserForm.css
        ├── pages/
        │   ├── LoginPage.jsx     # Page 1: Login
        │   ├── LoginPage.css
        │   ├── UsersPage.jsx     # Page 2: AG Grid user directory
        │   ├── UsersPage.css
        │   ├── AddUserPage.jsx   # Page 3: Add user
        │   ├── EditUserPage.jsx  # Page 4: Edit + delete user
        │   ├── EditUserPage.css
        │   └── FormPage.css      # Shared form page layout
        └── styles/
            └── global.css        # CSS variables, resets, utilities
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js ≥ 18.x
- MongoDB (running locally on port 27017, or use MongoDB Atlas)
- npm ≥ 9.x

### 1. Clone / unzip the project

```bash
unzip C0957767.zip
cd userweb
```

### 2. Setup file

follow the instruction in SetUp.md

React dev server runs at: `http://localhost:3000`

---

## User Manual

### Logging In

1. Navigate to `http://localhost:3000`
2. You will be redirected to the **Login page** automatically
3. Enter the demo credentials:
   - **Username:** `admin`
   - **Password:** `admin123`
   - _(or click the "Use admin / admin123" shortcut button)_
4. Click **Sign In** – you will be redirected to the **User Directory**

---

### User Directory (Page 2)

The main data grid displays all users stored in MongoDB.

| Feature            | How to use                                                             |
| ------------------ | ---------------------------------------------------------------------- |
| **Sort columns**   | Click any column header to sort ascending/descending                   |
| **Filter**         | Click the filter icon on any column header for column-specific filters |
| **Quick search**   | Type in the search bar above the grid to filter all columns at once    |
| **Navigate pages** | Use the pagination controls at the bottom of the grid                  |
| **Open a user**    | Click any row or the **Edit** button to open the edit form             |
| **Add a user**     | Click **+ Add User** in the top-right corner                           |
| **Refresh data**   | Click the **↻ Refresh** button                                         |

The stats cards at the top show:

- Total number of users in the database
- Number of countries represented
- The most recently added user

---

### Adding a User (Page 3)

1. Click **+ Add User** from the directory or the sidebar
2. Fill in all required fields (marked with `*`):
   - First Name, Last Name, Date of Birth
   - Email (must be unique), Phone Number
   - Address Line 1, City, Postal Code, Country
3. Optionally fill in Address Line 2 and Notes
4. Click **Create User**
5. On success, you will see shortcuts to:
   - **Edit this User** – jump to the edit page
   - **Add Another** – reset the form for another entry
   - **View Directory** – return to the grid

**Validation rules:**

- All `*` fields are required
- Email must match a valid format and be unique in the database
- Date of birth must be in the past
- First and last name must be at least 2 characters

---

### Editing a User (Page 4)

1. Click a row in the User Directory, or the **Edit** button
2. The form is pre-populated with the user's current data
3. Modify any fields you wish to change
4. Click **Save Changes**
5. A success message confirms the update

**Metadata strip** shows the user's MongoDB ID, creation date, and last update date.

---

### Deleting a User

On the Edit User page:

1. Click the red **🗑 Delete** button (top-right of the form, or in the Danger Zone sidebar)
2. A confirmation modal appears with the user's name
3. Click **Yes, Delete** to permanently remove the user
4. You will be redirected to the User Directory

> ⚠ Deletion is permanent and cannot be undone.

---

### Logging Out

Click the **logout icon** (arrow out of box) at the bottom of the sidebar.  
Your session will be cleared and you'll be redirected to the login page.

---

## REST API Reference

All endpoints except `/api/auth/login` require:

```
Authorization: Bearer <JWT token>
```

| Method   | Endpoint           | Description                                            |
| -------- | ------------------ | ------------------------------------------------------ |
| `POST`   | `/api/auth/login`  | Login → returns `{ token, admin }`                     |
| `POST`   | `/api/auth/logout` | Logout (stateless, informational)                      |
| `GET`    | `/api/users`       | List all users (supports `?page`, `?limit`, `?search`) |
| `POST`   | `/api/users`       | Create a new user                                      |
| `GET`    | `/api/users/:id`   | Get a single user by ID                                |
| `PUT`    | `/api/users/:id`   | Update a user by ID                                    |
| `DELETE` | `/api/users/:id`   | Delete a user by ID                                    |
| `GET`    | `/api/health`      | Health check                                           |

---

## 🛠 Technologies Used

| Layer                 | Technology                                 |
| --------------------- | ------------------------------------------ |
| **Runtime**           | Node.js 18+                                |
| **Backend Framework** | Express 4                                  |
| **Database**          | MongoDB with Mongoose ODM                  |
| **Authentication**    | JSON Web Tokens (JWT) + bcryptjs           |
| **Frontend**          | React 18 + React Router v6                 |
| **HTTP Client**       | Axios (with request/response interceptors) |
| **Data Grid**         | AG Grid Community Edition                  |
| **Fonts**             | Syne + DM Sans (Google Fonts)              |
| **State Management**  | React Context API                          |
| **CSS**               | Custom design system with CSS variables    |
| **Environment**       | dotenv                                     |

---
