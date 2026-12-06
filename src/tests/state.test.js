import { describe, expect, it } from "vitest";
import {
  activityAdded,
  activityMoved,
  activityNoteChanged,
  activityRemoved,
  activityReordered,
  itineraryCleared,
  selectActivitiesForDay,
} from "../features/itinerary/itinerarySlice";
import itineraryReducer from "../features/itinerary/itinerarySlice";
import {
  budgetAmountSet,
  selectIsOverBudget,
  selectRemaining,
  selectSpent,
} from "../features/budget/budgetSlice";
import budgetReducer from "../features/budget/budgetSlice";
import { sessionEnded } from "../app/sessionActions";

const makeActivity = (id, dayId, order, cost = 100) => ({
  id,
  dayId,
  order,
  cost,
  title: "Activity " + id,
  notes: "",
});

describe("itinerary reducer and selector", () => {
  it("adds an activity with a generated id", () => {
    const next = itineraryReducer(
      undefined,
      activityAdded({
        dayId: "day-1",
        destinationId: "kigali",
        title: "City tour",
        cost: 25000,
        category: "City",
      }),
    );

    expect(next.activities).toHaveLength(1);
    expect(next.activities[0].id).toBeTruthy();
    expect(next.activities[0].order).toBe(0);
  });

  it("removes an activity", () => {
    const previous = { activities: [makeActivity("a", "day-1", 0)] };
    const next = itineraryReducer(previous, activityRemoved("a"));

    expect(next.activities).toHaveLength(0);
  });

  it("moves an activity to another day", () => {
    const previous = {
      activities: [
        makeActivity("a", "day-1", 0),
        makeActivity("b", "day-2", 0),
      ],
    };
    const next = itineraryReducer(
      previous,
      activityMoved({ id: "a", dayId: "day-2" }),
    );

    expect(next.activities.find((item) => item.id === "a").dayId).toBe("day-2");
  });

  it("reorders activities within a day", () => {
    const previous = {
      activities: [
        makeActivity("a", "day-1", 0),
        makeActivity("b", "day-1", 1),
      ],
    };
    const next = itineraryReducer(
      previous,
      activityReordered({ id: "b", direction: -1 }),
    );

    expect(next.activities.find((item) => item.id === "b").order).toBe(0);
  });

  it("updates notes without mutating previous state", () => {
    const previous = { activities: [makeActivity("a", "day-1", 0)] };
    const next = itineraryReducer(
      previous,
      activityNoteChanged({ id: "a", notes: "Bring water" }),
    );

    expect(previous.activities[0].notes).toBe("");
    expect(next.activities[0].notes).toBe("Bring water");
  });

  it("returns one day's activities sorted by order", () => {
    const state = {
      itinerary: {
        activities: [
          makeActivity("b", "day-1", 1),
          makeActivity("a", "day-1", 0),
          makeActivity("c", "day-2", 0),
        ],
      },
    };

    expect(selectActivitiesForDay(state, "day-1").map((item) => item.id)).toEqual([
      "a",
      "b",
    ]);
  });

  it("clears the itinerary on logout", () => {
    const previous = { activities: [makeActivity("a", "day-1", 0)] };
    const next = itineraryReducer(previous, sessionEnded());

    expect(next.activities).toHaveLength(0);
  });

  it("clears the itinerary with itineraryCleared", () => {
    const previous = { activities: [makeActivity("a", "day-1", 0)] };
    const next = itineraryReducer(previous, itineraryCleared());

    expect(next.activities).toHaveLength(0);
  });
});

describe("budget reducer and selectors", () => {
  const state = {
    budget: { total: 500 },
    itinerary: {
      activities: [
        makeActivity("a", "day-1", 0, 200),
        makeActivity("b", "day-1", 1, 400),
      ],
    },
  };

  it("sets a numeric budget from the input value", () => {
    const next = budgetReducer(undefined, budgetAmountSet("1200"));

    expect(next.total).toBe(1200);
  });

  it("derives total spending", () => {
    expect(selectSpent(state)).toBe(600);
  });

  it("derives the remaining budget", () => {
    expect(selectRemaining(state)).toBe(-100);
  });

  it("detects when spending exceeds the budget", () => {
    expect(selectIsOverBudget(state)).toBe(true);
  });
});
