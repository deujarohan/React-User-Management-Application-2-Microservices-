/**
 * =============================================================
 *  UserWeb – Full-Stack MERN CRUD Application
 *  Author : Rohan Deuja
 *  CNumber: C0957767
 * =============================================================
 * index.js
 * ========
 * React application entry point.
 * Mounts the <App /> component into the DOM element with id="root".
 */

import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
