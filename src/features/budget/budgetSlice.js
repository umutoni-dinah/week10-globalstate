// src/features/budget/budgetSlice.js
import { createSelector, createSlice } from "@reduxjs/toolkit";

export const selectTotalBudget = (state) => state.budget.total;
const initialState = {
  total: 0, // Rwanda Francs (RWF)
};

const budgetSlice = createSlice({
  name: "budget",
  initialState,
  reducers: {
    budgetAmountSet(state, action) {
      state.total = Math.max(0, Number(action.payload) || 0);
    },
  },
});

export const { budgetAmountSet } = budgetSlice.actions;

// Input selectors
const selectActivities = (state) => state.itinerary.activities;

// Memoized selectors
export const selectSpent = createSelector(
  [selectActivities],
  (activities) => activities.reduce((sum, activity) => sum + activity.cost, 0)
);

export const selectRemaining = createSelector(
  [selectTotalBudget, selectSpent],
  (total, spent) => total - spent
);

export const selectIsOverBudget = createSelector(
  [selectTotalBudget, selectSpent],
  (total, spent) => spent > total
);

export default budgetSlice.reducer;