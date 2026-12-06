import { createSelector, createSlice, nanoid } from "@reduxjs/toolkit";
import { sessionEnded } from "../../app/sessionActions";
import { bookingSubmitted } from "../booking/bookingSlice";

const initialState = {
  activities: [],
};
export const selectActivities = (state) => state.itinerary.activities;

export const selectActivitiesForDay = createSelector(
  [selectActivities, (_state, dayId) => dayId],
  (activities, dayId) =>
    activities
      .filter((activity) => activity.dayId === dayId)
      .slice()
      .sort((a, b) => a.order - b.order),
);

const itinerarySlice = createSlice({
  name: "itinerary",
  initialState,
  reducers: {
    activityAdded: {
      prepare({ dayId, destinationId, title, cost, category }) {
        return {
          payload: {
            id: nanoid(),
            dayId,
            destinationId,
            title,
            cost: Number(cost) || 0,
            category,
            notes: "",
          },
        };
      },

      reducer(state, action) {
        const activity = action.payload;
        const dayActivities = state.activities.filter(
          (item) => item.dayId === activity.dayId,
        );

        state.activities.push({
          ...activity,
          order: dayActivities.length,
        });
      },
    },

    activityRemoved(state, action) {
      state.activities = state.activities.filter(
        (activity) => activity.id !== action.payload,
      );
    },

    activityMoved(state, action) {
      const { id, dayId } = action.payload;
      const activity = state.activities.find((item) => item.id === id);

      if (!activity || activity.dayId === dayId) return;

      const destinationDay = state.activities.filter(
        (item) => item.dayId === dayId,
      );

      activity.dayId = dayId;
      activity.order = destinationDay.length;
    },

    activityReordered(state, action) {
      const { id, direction } = action.payload;
      const activity = state.activities.find((item) => item.id === id);
      if (!activity) return;

      const dayActivities = state.activities
        .filter((item) => item.dayId === activity.dayId)
        .sort((a, b) => a.order - b.order);

      const currentIndex = dayActivities.findIndex((item) => item.id === id);
      const nextIndex = currentIndex + direction;

      if (nextIndex < 0 || nextIndex >= dayActivities.length) return;

      const current = dayActivities[currentIndex];
      const next = dayActivities[nextIndex];
      [current.order, next.order] = [next.order, current.order];
    },

    activityNoteChanged(state, action) {
      const { id, notes } = action.payload;
      const activity = state.activities.find((item) => item.id === id);

      if (activity) activity.notes = notes;
    },

    itineraryCleared() {
      return initialState;
    },
  }, // closes reducers

 extraReducers: (builder) => {
  builder
    .addCase(sessionEnded, () => initialState)
    .addCase(bookingSubmitted.fulfilled, () => initialState);
},
}); // closes createSlice

export const {
  activityAdded,
  activityRemoved,
  activityMoved,
  activityReordered,
  activityNoteChanged,
  itineraryCleared,
} = itinerarySlice.actions;
export default itinerarySlice.reducer;
