import { configureStore } from "@reduxjs/toolkit";
import itineraryReducer from "../features/itinerary/itinerarySlice";
import budgetReducer from "../features/budget/budgetSlice";
import preferencesReducer from "../features/preferences/preferencesSlice";
import bookingReducer from "../features/booking/bookingSlice";

const STORAGE_KEY = "rwanda-explorer-state";
const SAVE_INTERVAL = 500;

function loadSavedState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return undefined;

    const parsed = JSON.parse(saved);
    return {
      itinerary: parsed.itinerary,
      budget: parsed.budget,
      preferences: parsed.preferences,
    };
  } catch {
    return undefined;
  }
}

export const store = configureStore({
  reducer: {
    itinerary: itineraryReducer,
    budget: budgetReducer,
    preferences: preferencesReducer,
    booking: bookingReducer,
  },
  preloadedState: loadSavedState(),
});

// Throttle saves so rapid changes don't write to storage every time.
let lastSaved = 0;
let pendingSave = null;

function saveSelectedState() {
  pendingSave = null;
  lastSaved = Date.now();

  const { itinerary, budget, preferences } = store.getState();

  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ itinerary, budget, preferences })
    );
  } catch {
    // Storage may be unavailable in some browser settings.
  }
}

store.subscribe(() => {
  if (pendingSave) return;

  const wait = Math.max(0, SAVE_INTERVAL - (Date.now() - lastSaved));

  if (wait === 0) {
    saveSelectedState();
  } else {
    pendingSave = setTimeout(saveSelectedState, wait);
  }
});