import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { FormSchema, Field } from "../types/field";

interface ValidationErrors {
  [fieldId: string]: string | null;
}

const STORAGE_KEY = "savedForms";

const PreviewPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [form, setForm] = useState<FormSchema | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<ValidationErrors>({});

  // Load form schema by id from localStorage
  useEffect(() => {
    const savedFormsStr = localStorage.getItem(STORAGE_KEY);
    if (savedFormsStr) {
      const savedForms: FormSchema[] = JSON.parse(savedFormsStr);
      const foundForm = savedForms.find((f) => f.id === id);
      if (foundForm) {
        setForm(foundForm);

        // Initialize values with defaultValues or empty
        const initialValues: Record<string, string> = {};
        foundForm.fields.forEach((field) => {
          initialValues[field.id] = field.defaultValue || "";
        });
        setValues(initialValues);

        // Initial validation pass
        const initialErrors: ValidationErrors = {};
        foundForm.fields.forEach((field) => {
          initialErrors[field.id] = validateField(field, initialValues[field.id]);
        });
        setErrors(initialErrors);
      }
    }
  }, [id]);

  // Validate a single field value
  const validateField = (field: Field, value: string): string | null => {
    if (field.required && value.trim() === "") {
      return "This field is required";
    }
    if (
      field.validation?.minLength !== undefined &&
      value.length < field.validation.minLength
    ) {
      return `Minimum length is ${field.validation.minLength}`;
    }
    if (
      field.validation?.maxLength !== undefined &&
      value.length > field.validation.maxLength
    ) {
      return `Maximum length is ${field.validation.maxLength}`;
    }
    if (field.validation?.email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        return "Invalid email format";
      }
    }
    if (field.validation?.passwordRule) {
      const passwordRegex = /^(?=.*[0-9]).{8,}$/;
      if (!passwordRegex.test(value)) {
        return "Password must be at least 8 characters and contain a number";
      }
    }
    return null;
  };

  // Calculate derived field values
  const calculateDerivedField = (field: Field, currentValues: Record<string, string>) => {
    if (!field.derived) return "";
    if (field.derived.type === "ageFromDOB") {
      const dobValue = currentValues[field.derived.parentId];
      if (!dobValue) return "";
      const dob = new Date(dobValue);
      const diff = Date.now() - dob.getTime();
      const ageDate = new Date(diff);
      return Math.abs(ageDate.getUTCFullYear() - 1970).toString();
    }
    // Add more derived types if needed here
    return "";
  };

  // Handle input change and validation
  const handleChange = (field: Field, newValue: string) => {
    let updatedValues = { ...values, [field.id]: newValue };

    // Update derived fields if this is a parent field
    if (form) {
      form.fields.forEach((f) => {
        if (f.derived && f.derived.parentIds.includes(field.id)) {
          updatedValues[f.id] = calculateDerivedField(f, updatedValues);
        }
      });
    }

    setValues(updatedValues);

    // Validate current field
    setErrors((prev) => ({
      ...prev,
      [field.id]: validateField(field, newValue),
    }));

    // Validate affected derived fields too
    if (form) {
      form.fields.forEach((f) => {
        if (f.derived && f.derived.parentIds.includes(field.id)) {
          setErrors((prev) => ({
            ...prev,
            [f.id]: validateField(f, updatedValues[f.id]),
          }));
        }
      });
    }
  };

  if (!form) return <div>Loading form...</div>;

  return (
    <div style={{ maxWidth: 700, margin: "20px auto", padding: 20 }}>
      <h1 style={{ textAlign: "center" }}>Preview: {form.formName}</h1>
      <form noValidate>
        {form.fields.map((field) => {
          const error = errors[field.id];
          const value = values[field.id] || "";
          const isDerived = !!field.derived;

          return (
            <div key={field.id} style={{ marginBottom: 24 }}>
              <label
                htmlFor={field.id}
                style={{ fontWeight: "bold", display: "block", marginBottom: 6 }}
              >
                {field.label} {field.required && <span style={{ color: "red" }}>*</span>}
              </label>

              {field.type === "text" && (
                <input
                  id={field.id}
                  type="text"
                  value={value}
                  disabled={isDerived}
                  onChange={(e) => handleChange(field, e.target.value)}
                  style={{ width: "100%", padding: 8, fontSize: 16 }}
                />
              )}

              {field.type === "number" && (
                <input
                  id={field.id}
                  type="number"
                  value={value}
                  disabled={isDerived}
                  onChange={(e) => handleChange(field, e.target.value)}
                  style={{ width: "100%", padding: 8, fontSize: 16 }}
                />
              )}

              {field.type === "textarea" && (
                <textarea
                  id={field.id}
                  value={value}
                  disabled={isDerived}
                  onChange={(e) => handleChange(field, e.target.value)}
                  style={{ width: "100%", padding: 8, fontSize: 16, minHeight: 100 }}
                />
              )}

              {field.type === "select" && (
                <select
                  id={field.id}
                  value={value}
                  disabled={isDerived}
                  onChange={(e) => handleChange(field, e.target.value)}
                  style={{ width: "100%", padding: 8, fontSize: 16 }}
                >
                  <option value="">Select</option>
                  {field.options?.map((opt) => (
                    <option key={opt.id} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              )}

              {field.type === "radio" && (
                <div>
                  {field.options?.map((opt) => (
                    <label key={opt.id} style={{ marginRight: 20, cursor: isDerived ? "default" : "pointer" }}>
                      <input
                        type="radio"
                        name={field.id}
                        value={opt.value}
                        disabled={isDerived}
                        checked={value === opt.value}
                        onChange={() => handleChange(field, opt.value)}
                        style={{ marginRight: 6 }}
                      />
                      {opt.label}
                    </label>
                  ))}
                </div>
              )}

              {field.type === "checkbox" && (
                <div>
                  {field.options?.map((opt) => {
                    const checked = value.split(",").includes(opt.value);
                    return (
                      <label key={opt.id} style={{ marginRight: 20, cursor: isDerived ? "default" : "pointer" }}>
                        <input
                          type="checkbox"
                          name={`${field.id}-${opt.id}`}
                          disabled={isDerived}
                          checked={checked}
                          onChange={(e) => {
                            let newValArr = value ? value.split(",") : [];
                            if (e.target.checked) {
                              newValArr.push(opt.value);
                            } else {
                              newValArr = newValArr.filter((v) => v !== opt.value);
                            }
                            handleChange(field, newValArr.join(","));
                          }}
                          style={{ marginRight: 6 }}
                        />
                        {opt.label}
                      </label>
                    );
                  })}
                </div>
              )}

              {field.type === "date" && (
                <input
                  id={field.id}
                  type="date"
                  value={value}
                  disabled={isDerived}
                  onChange={(e) => handleChange(field, e.target.value)}
                  style={{ padding: 8, fontSize: 16 }}
                />
              )}

              {error && (
                <div style={{ color: "red", marginTop: 6, fontWeight: "bold" }}>{error}</div>
              )}
            </div>
          );
        })}
      </form>
    </div>
  );
};

export default PreviewPage;
