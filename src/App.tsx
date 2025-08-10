import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import CreatePage from "./pages/CreatePage";
import MyFormsPage from "./pages/MyFormsPage";
import PreviewPage from "./pages/PreviewPage";

function App() {
  return (
    <Routes>
      {/* Redirect root to /create */}
      <Route path="/" element={<Navigate to="/create" replace />} />

      {/* Create form page */}
      <Route path="/create" element={<CreatePage />} />

      {/* My Forms list page */}
      <Route path="/myforms" element={<MyFormsPage />} />

      {/* Preview a saved form by ID */}
      <Route path="/preview/:id" element={<PreviewPage />} />

      {/* Optional: Add 404 Not Found route */}
      <Route path="*" element={<div>Page Not Found</div>} />
    </Routes>
  );
}

export default App;
