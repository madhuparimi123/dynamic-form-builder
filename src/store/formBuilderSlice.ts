import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Field } from "../types/field";
import { v4 as uuidv4 } from "uuid";

interface FormBuilderState {
  fields: Field[];
}

const initialState: FormBuilderState = {
  fields: [],
};

const formBuilderSlice = createSlice({
  name: "formBuilder",
  initialState,
  reducers: {
    addField: (state, action: PayloadAction<Omit<Field, "id">>) => {
      state.fields.push({ ...action.payload, id: uuidv4() });
    },
    removeField: (state, action: PayloadAction<string>) => {
      state.fields = state.fields.filter(f => f.id !== action.payload);
    },
    updateField: (state, action: PayloadAction<Field>) => {
      const index = state.fields.findIndex(f => f.id === action.payload.id);
      if (index !== -1) state.fields[index] = action.payload;
    },
    setFields: (state, action: PayloadAction<Field[]>) => {
      state.fields = action.payload;
    }
  }
});

export const { addField, removeField, updateField, setFields } = formBuilderSlice.actions;
export default formBuilderSlice.reducer;
