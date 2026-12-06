import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { submitBooking } from "../../api/bookingApi";
import { sessionEnded } from "../../app/sessionActions";

const initialState = {
  traveller: { name: "", email: "" },
  step: "traveller",
  status: "idle",
  error: null,
  reference: null,
};

export const bookingSubmitted = createAsyncThunk(
  "booking/bookingSubmitted",
  async (_, { getState, rejectWithValue }) => {
    const { itinerary, booking } = getState();

    if (!itinerary.activities.length) {
      return rejectWithValue("Add an activity before booking.");
    }

    if (!booking.traveller.name || !booking.traveller.email) {
      return rejectWithValue("Enter your name and email before booking.");
    }

    try {
      return await submitBooking({
        traveller: booking.traveller,
        activities: itinerary.activities,
      });
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : "Booking failed."
      );
    }
  }
);

const bookingSlice = createSlice({
  name: "booking",
  initialState,
  reducers: {
    travellerDetailsSaved(state, action) {
      state.traveller = action.payload;
      state.step = "review";
    },
    bookingStepChanged(state, action) {
      state.step = action.payload;
    },
    bookingCancelled() {
      return initialState;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(bookingSubmitted.pending, (state) => {
        state.status = "submitting";
        state.error = null;
      })
      .addCase(bookingSubmitted.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.step = "confirmation";
        state.reference = action.payload.reference;
      })
      .addCase(bookingSubmitted.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || action.error.message;
      })
      .addCase(sessionEnded, () => initialState);
  },
});

export const {
  travellerDetailsSaved,
  bookingStepChanged,
  bookingCancelled,
} = bookingSlice.actions;

export const selectTraveller = (state) => state.booking.traveller;
export const selectBookingStep = (state) => state.booking.step;
export const selectBookingStatus = (state) => state.booking.status;
export const selectBookingError = (state) => state.booking.error;
export const selectBookingReference = (state) => state.booking.reference;

export default bookingSlice.reducer;