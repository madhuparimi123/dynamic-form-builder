import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FormSchema } from "../types/field";

const STORAGE_KEY = "savedForms";

const MyFormsPage: React.FC = () => {
  const [savedForms, setSavedForms] = useState<FormSchema[]>([]);

  useEffect(() => {
    const savedFormsStr = localStorage.getItem(STORAGE_KEY);
    if (savedFormsStr) {
      setSavedForms(JSON.parse(savedFormsStr));
    }
  }, []);

  const clearAllForms = () => {
    localStorage.removeItem(STORAGE_KEY);
    setSavedForms([]);
  };

  return (
    <div style={{ padding: "30px", fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif", backgroundColor: "#f9f9f9", minHeight: "100vh" }}>
      <h1 style={{ color: "#333", marginBottom: "20px" }}>My Forms</h1>

      {savedForms.length === 0 ? (
        <p style={{ fontSize: "18px", color: "#666" }}>No forms saved yet.</p>
      ) : (
        <>
          <ul style={{ listStyle: "none", padding: 0 }}>
            {savedForms.map((form) => (
              <li
                key={form.id}
                style={{
                  backgroundColor: "#fff",
                  padding: "15px 20px",
                  marginBottom: "15px",
                  borderRadius: "8px",
                  boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
                  transition: "background-color 0.3s",
                }}
                onMouseEnter={e => (e.currentTarget.style.backgroundColor = "#e6f0ff")}
                onMouseLeave={e => (e.currentTarget.style.backgroundColor = "#fff")}
              >
                <Link
                  to={`/preview/${form.id}`}
                  style={{ fontWeight: "600", fontSize: "18px", color: "#007bff", textDecoration: "none" }}
                >
                  {form.formName}
                </Link>
                <br />
                <small style={{ color: "#888", fontSize: "14px" }}>
                  Date of creation: {new Date(form.createdAt).toLocaleString()}
                </small>
              </li>
            ))}
          </ul>

          <button
            onClick={clearAllForms}
            style={{
              marginTop: "30px",
              padding: "12px 25px",
              backgroundColor: "#d9534f",
              color: "white",
              fontWeight: "600",
              fontSize: "16px",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              boxShadow: "0 4px 8px rgba(217, 83, 79, 0.3)",
              transition: "background-color 0.3s",
            }}
            onMouseEnter={e => (e.currentTarget.style.backgroundColor = "#c9302c")}
            onMouseLeave={e => (e.currentTarget.style.backgroundColor = "#d9534f")}
          >
            Clear All Saved Forms
          </button>
        </>
      )}
    </div>
  );
};

export default MyFormsPage;
