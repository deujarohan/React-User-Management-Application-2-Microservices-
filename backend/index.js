/**
 * =============================================================
 *  UserWeb – Full-Stack MERN CRUD Application
 *  Author : Rohan Deuja
 *  CNumber: C0957767
 * =============================================================
 *
 *  File    : index.js  (Express entry point / backend server)
 *  Purpose : Bootstraps the Express server, connects to MongoDB,
 *            mounts all REST API routes, and starts listening.
 *
 *  REST API Endpoints exposed:
 *    POST   /api/auth/login        – authenticate a user
 *    GET    /api/users             – list all users (paginated)
 *    POST   /api/users             – create a new user
 *    GET    /api/users/:id         – fetch a single user by ID
 *    PUT    /api/users/:id         – update a user by ID
 *    DELETE /api/users/:id         – delete a user by ID
 *
 *  Technologies:
 *    • Node.js   – runtime environment
 *    • Express   – HTTP framework
 *    • Mongoose  – MongoDB ODM
 *    • JWT       – JSON Web Tokens for auth
 *    • dotenv    – environment variable management
 *    • cors      – Cross-Origin Resource Sharing middleware
 * =============================================================
 */

// ── Core Node / npm imports ───────────────────────────────────
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");

// ── Load environment variables from .env file ─────────────────
dotenv.config();

// ── Import route modules ──────────────────────────────────────
const userRoutes = require("./routes/users"); // CRUD routes for users
const authRoutes = require("./routes/auth"); // Login / auth routes

// ── Create the Express application ───────────────────────────
const app = express();

// ── Port: use env var or fall back to 5000 ───────────────────
const PORT = process.env.PORT || 5000;

// =============================================================
//  MIDDLEWARE
// =============================================================

/**
 * cors() – allow cross-origin requests from the React dev server
 * (http://localhost:3000).  In production, restrict to your domain.
 */
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:3000",
    credentials: true,
  })
);

/**
 * express.json() – parse incoming JSON request bodies so that
 * req.body is populated automatically.
 */
app.use(express.json());

/**
 * express.urlencoded() – parse URL-encoded form data
 * (needed if any form posts as application/x-www-form-urlencoded)
 */
app.use(express.urlencoded({ extended: true }));

// ── Simple request logger (development convenience) ──────────
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// =============================================================
//  API ROUTES
// =============================================================

// Mount the auth routes  → /api/auth/*
app.use("/api/auth", authRoutes);

// Mount the user CRUD routes → /api/users/*
app.use("/api/users", userRoutes);

// Health-check endpoint – useful for CI / Docker probes
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date() });
});

// =============================================================
//  404 HANDLER  (catch-all for unmatched routes)
// =============================================================
app.use((_req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// =============================================================
//  GLOBAL ERROR HANDLER
// =============================================================
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error("Unhandled error:", err);
  res.status(err.status || 500).json({
    message: err.message || "Internal server error",
  });
});

// =============================================================
//  DATABASE CONNECTION  →  then start HTTP server
// =============================================================
const MONGO_URI =
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/userverse";

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("✅  MongoDB connected successfully");

    // Only start listening AFTER the database is ready
    app.listen(PORT, () => {
      console.log(`🚀  UserWeb API server running on http://localhost:${PORT}`);
      console.log(`📋  Health check: http://localhost:${PORT}/api/health`);
    });
  })
  .catch((err) => {
    console.error("❌  MongoDB connection failed:", err.message);
    process.exit(1); // Exit so a process manager can restart the server
  });
