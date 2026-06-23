// main.jsx
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import App from "./App";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: "#0a0a0a",
            color: "#ffffff",
            border: "1px solid #27272a",
            borderRadius: "0px",
            boxShadow: "none",
            padding: "12px 14px",
          },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>,
);
