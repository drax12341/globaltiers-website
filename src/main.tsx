import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./ui.css";
import "./dialogs.css";
import "./competitive.css";
import "./responsive.css";
import "./continuation.css";
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
