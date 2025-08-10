import { FormSchema } from "../types/field";

const LS_KEY = "upliance_forms_v1";

export function saveForm(form: FormSchema) {
  const forms = getForms();
  forms.push(form);
  localStorage.setItem(LS_KEY, JSON.stringify(forms));
}

export function getForms(): FormSchema[] {
  const raw = localStorage.getItem(LS_KEY);
  return raw ? JSON.parse(raw) : [];
}

export function deleteForm(id: string) {
  const forms = getForms().filter((f) => f.id !== id);
  localStorage.setItem(LS_KEY, JSON.stringify(forms));
}

export {}; // 👈 forces this to be treated as a module
