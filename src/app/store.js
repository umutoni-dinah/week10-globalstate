import { configureStore } from "@reduxjs/toolkit";
import itineraryReducer from "../features/itinerary/itinerarySlice";
import budgetReducer from "../features/budget/budgetSlice";

export const store = configureStore({
  reducer: {
    itinerary: itineraryReducer,
    budget: budgetReducer,
  },
});