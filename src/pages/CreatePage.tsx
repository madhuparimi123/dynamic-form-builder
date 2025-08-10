import React, { useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { Field, FormSchema, FieldType } from "../types/field";

const STORAGE_KEY = "savedForms";

const fieldTypes: FieldType[] = [
  "text",
  "number",
  "textarea",
  "select",
  "radio",
  "checkbox",
  "date",
];

const CreatePage: React.FC = () => {
  const [formName, setFormName] = useState("");
  const [fields, setFields] = useState<Field[]>([]);

  const addField = () => {
    const newField: Field = {
      id: uuidv4(),
      label: "",
      type: "text",
      required: false,
      defaultValue: "",
      options: [],
      validation: {
        minLength: 0,
        maxLength: 1000,
        email: false,
        passwordRule: false,
      },
      derived: null,
    };
    setFields([...fields, newField]);
  };

  const updateField = (id: string, updatedField: Partial<Field>) => {
    setFields(fields.map((f) => (f.id === id ? { ...f, ...updatedField } : f)));
  };

  const removeField = (id: string) => {
    setFields(fields.filter((f) => f.id !== id));
  };

  const addOption = (fieldId: string) => {
    const optionId = uuidv4();
    setFields(
      fields.map((field) => {
        if (field.id === fieldId) {
          const options = field.options || [];
          return {
            ...field,
            options: [...options, { id: optionId, label: "", value: "" }],
          };
        }
        return field;
      })
    );
  };

  const updateOption = (
    fieldId: string,
    optionId: string,
    updatedOption: Partial<{ label: string; value: string }>
  ) => {
    setFields(
      fields.map((field) => {
        if (field.id === fieldId) {
          return {
            ...field,
            options: field.options?.map((opt) =>
              opt.id === optionId ? { ...opt, ...updatedOption } : opt
            ),
          };
        }
        return field;
      })
    );
  };

  const removeOption = (fieldId: string, optionId: string) => {
    setFields(
      fields.map((field) => {
        if (field.id === fieldId) {
          return {
            ...field,
            options: field.options?.filter((opt) => opt.id !== optionId) || [],
          };
        }
        return field;
      })
    );
  };

  // Validation before saving
  const validateForm = (): boolean => {
    if (!formName.trim()) {
      alert("Please enter a form name before saving.");
      return false;
    }

    for (let i = 0; i < fields.length; i++) {
      const f = fields[i];

      // Label cannot be empty for any field
      if (!f.label.trim()) {
        alert(`Field #${i + 1}: Label cannot be empty.`);
        return false;
      }

      // Check min/max length for label
      const minLen = f.validation?.minLength || 0;
      const maxLen = f.validation?.maxLength || 1000;
      if (f.label.length < minLen) {
        alert(`Field #${i + 1}: Label must be at least ${minLen} characters.`);
        return false;
      }
      if (f.label.length > maxLen) {
        alert(`Field #${i + 1}: Label must be at most ${maxLen} characters.`);
        return false;
      }

      // Email format validation
      if (f.validation?.email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(f.label)) {
          alert(`Field #${i + 1}: Label must be a valid email format.`);
          return false;
        }
      }

      // Custom password rule validation
      if (f.validation?.passwordRule) {
        const pwdRegex = /^(?=.*[0-9]).{8,}$/;
        if (!pwdRegex.test(f.label)) {
          alert(`Field #${i + 1}: Password must be at least 8 characters and contain a number.`);
          return false;
        }
      }
    }

    return true;
  };

  const saveForm = () => {
    if (!validateForm()) return;

    const newForm: FormSchema = {
      id: uuidv4(),
      formName: formName.trim(),
      createdAt: new Date().toISOString(),
      fields,
    };

    const savedFormsStr = localStorage.getItem(STORAGE_KEY);
    const savedForms: FormSchema[] = savedFormsStr ? JSON.parse(savedFormsStr) : [];

    savedForms.push(newForm);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(savedForms));
    alert("Form saved successfully!");
    setFormName("");
    setFields([]);
  };

  // Styles for buttons
  const addFieldButtonStyle: React.CSSProperties = {
    padding: "10px 16px",
    fontSize: 16,
    marginRight: 10,
    cursor: "pointer",
    borderRadius: 5,
    border: "none",
    backgroundColor: "#007bff", // Blue
    color: "#fff",
    transition: "background-color 0.3s ease",
  };

  const saveFormButtonStyle: React.CSSProperties = {
    padding: "10px 16px",
    fontSize: 16,
    cursor: "pointer",
    borderRadius: 5,
    border: "none",
    backgroundColor: "#28a745", // Green
    color: "#fff",
    transition: "background-color 0.3s ease",
  };

  return (
    <div
      style={{
        maxWidth: 900,
        margin: "20px auto",
        padding: 20,
        backgroundColor: "#f9f9f9",
        borderRadius: 8,
        boxShadow: "0 0 10px rgba(0,0,0,0.1)",
      }}
    >
      <h1 style={{ textAlign: "center", marginBottom: 24 }}>
        Create Form Page - Dynamic Form Builder
      </h1>

      <div style={{ marginBottom: 20, textAlign: "center" }}>
        <label htmlFor="formName" style={{ fontWeight: "bold", marginRight: 10 }}>
          Form Name:
        </label>
        <input
          id="formName"
          type="text"
          value={formName}
          onChange={(e) => setFormName(e.target.value)}
          placeholder="Enter form name"
          style={{
            padding: "8px 12px",
            width: 250,
            fontSize: 16,
            borderRadius: 5,
            border: "1px solid #ccc",
          }}
        />
      </div>

      {fields.map((field, index) => (
        <div
          key={field.id}
          style={{
            border: "1px solid #ccc",
            padding: 16,
            marginBottom: 16,
            borderRadius: 6,
            backgroundColor: "#fff",
          }}
        >
          <div style={{ marginBottom: 10 }}>
            <strong>Field #{index + 1}</strong>
          </div>

          <div style={{ marginBottom: 10 }}>
            <label>
              Label:{" "}
              <input
                type="text"
                value={field.label}
                onChange={(e) =>
                  updateField(field.id, { label: e.target.value })
                }
                placeholder="Field label"
                style={{ padding: 6, width: "80%", borderRadius: 4, border: "1px solid #ccc" }}
              />
            </label>
          </div>

          <div style={{ marginBottom: 10 }}>
            <label>
              Type:{" "}
              <select
                value={field.type}
                onChange={(e) =>
                  updateField(field.id, { type: e.target.value as FieldType })
                }
                style={{ padding: 6, borderRadius: 4, border: "1px solid #ccc" }}
              >
                {fieldTypes.map((type) => (
                  <option key={type} value={type}>
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div style={{ marginBottom: 10 }}>
            <label>
              Required:{" "}
              <input
                type="checkbox"
                checked={field.required}
                onChange={(e) =>
                  updateField(field.id, { required: e.target.checked })
                }
              />
            </label>
          </div>

          <div style={{ marginBottom: 10 }}>
            <label>
              Default Value:{" "}
              <input
                type="text"
                value={field.defaultValue || ""}
                onChange={(e) =>
                  updateField(field.id, { defaultValue: e.target.value })
                }
                placeholder="Optional default value"
                style={{ padding: 6, width: "80%", borderRadius: 4, border: "1px solid #ccc" }}
              />
            </label>
          </div>

          {(field.type === "select" ||
            field.type === "radio" ||
            field.type === "checkbox") && (
            <div style={{ marginBottom: 10 }}>
              <div>
                Options:
                <button
                  type="button"
                  onClick={() => addOption(field.id)}
                  style={{
                    marginLeft: 10,
                    padding: "4px 10px",
                    cursor: "pointer",
                    borderRadius: 4,
                    border: "1px solid #007bff",
                    backgroundColor: "#007bff",
                    color: "white",
                  }}
                >
                  Add Option
                </button>
              </div>
              {field.options?.map((option) => (
                <div key={option.id} style={{ marginTop: 6 }}>
                  <input
                    type="text"
                    placeholder="Label"
                    value={option.label}
                    onChange={(e) =>
                      updateOption(field.id, option.id, { label: e.target.value })
                    }
                    style={{
                      padding: 6,
                      width: "40%",
                      marginRight: 10,
                      borderRadius: 4,
                      border: "1px solid #ccc",
                    }}
                  />
                  <input
                    type="text"
                    placeholder="Value"
                    value={option.value}
                    onChange={(e) =>
                      updateOption(field.id, option.id, { value: e.target.value })
                    }
                    style={{
                      padding: 6,
                      width: "40%",
                      borderRadius: 4,
                      border: "1px solid #ccc",
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => removeOption(field.id, option.id)}
                    style={{
                      marginLeft: 8,
                      cursor: "pointer",
                      backgroundColor: "#dc3545",
                      color: "white",
                      border: "none",
                      borderRadius: 4,
                      padding: "6px 10px",
                    }}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => removeField(field.id)}
            style={{
              backgroundColor: "#dc3545",
              color: "white",
              border: "none",
              borderRadius: 5,
              padding: "8px 12px",
              cursor: "pointer",
              marginTop: 10,
            }}
          >
            Remove Field
          </button>
        </div>
      ))}

      <div style={{ textAlign: "center", marginTop: 20 }}>
        <button
          type="button"
          onClick={addField}
          style={addFieldButtonStyle}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#0056b3")}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#007bff")}
        >
          Add Field
        </button>
        <button
          type="button"
          onClick={saveForm}
          style={saveFormButtonStyle}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#19692c")}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#28a745")}
        >
          Save Form
        </button>
      </div>
    </div>
  );
};

export default CreatePage;
