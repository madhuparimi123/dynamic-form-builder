// types/field.ts

export interface FieldOption {
  id: string;
  label: string;
  value: string;
}

export type FieldType =
  | "text"
  | "number"
  | "textarea"
  | "select"
  | "radio"
  | "checkbox"
  | "date";

export interface Field {
  id: string;
  type: FieldType;
  label: string;
  required: boolean;
  defaultValue?: string;
  options?: FieldOption[];
  validation?: Record<string, any>;
  derived?: any;
}

export interface FormSchema {
  id: string;
  formName: string;
  createdAt: string;
  fields: Field[];
}
