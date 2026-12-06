import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  theme: "light",
  currency: "RWF",
};

const preferencesSlice = createSlice({
  name: "preferences",
  initialState,
  reducers: {
    themeChanged(state, action) {
      state.theme = action.payload === "dark" ? "dark" : "light";
    },
    currencyChanged(state, action) {
      state.currency = action.payload === "USD" ? "USD" : "RWF";
    },
  },
});

export const { themeChanged, currencyChanged } = preferencesSlice.actions;

export const selectTheme = (state) => state.preferences.theme;
export const selectCurrency = (state) => state.preferences.currency;

export default preferencesSlice.reducer;