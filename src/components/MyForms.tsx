import React, { useState, useEffect } from "react";

interface FormField {
  id: number;
  value: string;
}

const STORAGE_KEY = "myFormsFields";

const MyForms: React.FC = () => {
  const [fields, setFields] = useState<FormField[]>([]);
  const [errorIds, setErrorIds] = useState<number[]>([]);
  const [submitError, setSubmitError] = useState("");
  const [submittedData, setSubmittedData] = useState<FormField[] | null>(null);

  useEffect(() => {
    const savedFields = localStorage.getItem(STORAGE_KEY);
    if (savedFields) {
      setFields(JSON.parse(savedFields));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fields));
  }, [fields]);

  const addField = () => {
    setFields([...fields, { id: Date.now(), value: "" }]);
  };

  const removeField = (id: number) => {
    setFields(fields.filter(field => field.id !== id));
    setErrorIds(errorIds.filter(eid => eid !== id));
  };

  const updateField = (id: number, newValue: string) => {
    setFields(
      fields.map(field =>
        field.id === id ? { ...field, value: newValue } : field
      )
    );
    setErrorIds(errorIds.filter(eid => eid !== id));
  };

  const handleSubmit = () => {
    const emptyFields = fields.filter(field => field.value.trim() === "");
    if (emptyFields.length > 0) {
      setErrorIds(emptyFields.map(field => field.id));
      setSubmitError("Please fill all fields before submitting.");
      setSubmittedData(null);
      return;
    }
    setSubmitError("");
    setErrorIds([]);
    setSubmittedData(fields);
    alert("Form submitted! See data below.");
    console.log("Submitted Fields:", fields);
  };

  const downloadCSV = () => {
    if (!submittedData || submittedData.length === 0) {
      alert("No data to download!");
      return;
    }

    const csvHeader = "Field Number,Value\n";
    const csvRows = submittedData
      .map((field, idx) => `${idx + 1},"${field.value.replace(/"/g, '""')}"`)
      .join("\n");

    const csvContent = csvHeader + csvRows;
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "form-data.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const downloadJSON = () => {
    if (!submittedData || submittedData.length === 0) {
      alert("No data to download!");
      return;
    }
    
    const jsonStr = JSON.stringify(submittedData, null, 2);
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "form-data.json");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const clearAll = () => {
    setFields([]);
    setErrorIds([]);
    setSubmitError("");
    setSubmittedData(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <div>
      <h1>My Forms</h1>
      {fields.map((field, index) => (
        <div key={field.id} style={{ marginBottom: "8px" }}>
          <input
            type="text"
            placeholder={`Field #${index + 1}`}
            value={field.value}
            onChange={e => updateField(field.id, e.target.value)}
            style={{
              borderColor: errorIds.includes(field.id) ? "red" : undefined,
              borderWidth: errorIds.includes(field.id) ? "2px" : undefined,
              outline: "none",
              padding: "4px 8px",
            }}
          />
          <button
            onClick={() => removeField(field.id)}
            style={{ marginLeft: "8px" }}
          >
            Remove
          </button>
        </div>
      ))}

      <button
        onClick={addField}
        style={{ marginTop: "12px", marginRight: "8px" }}
      >
        Add Field
      </button>
      <button onClick={handleSubmit} style={{ marginTop: "12px" }}>
        Submit
      </button>
      <button onClick={clearAll} style={{ marginTop: "12px", marginLeft: "8px" }}>
        Clear All
      </button>

      {submitError && (
        <p style={{ color: "red", marginTop: "12px" }}>{submitError}</p>
      )}

      {submittedData && (
        <div style={{ marginTop: "20px", padding: "10px", backgroundColor: "#e0ffe0" }}>
          <h3>Submitted Data:</h3>
          <ul>
            {submittedData.map((field, idx) => (
              <li key={field.id}>
                Field #{idx + 1}: {field.value}
              </li>
            ))}
          </ul>
          <button onClick={downloadCSV} style={{ marginRight: "10px" }}>
            Download CSV
          </button>
          <button onClick={downloadJSON}>
            Download JSON
          </button>
        </div>
      )}
    </div>
  );
};

export default MyForms;
