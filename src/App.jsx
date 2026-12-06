import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  activityAdded,
  activityMoved,
  activityNoteChanged,
  activityRemoved,
  activityReordered,
  selectActivitiesForDay,
} from "./features/itinerary/itinerarySlice";
import {
  budgetAmountSet,
  selectIsOverBudget,
  selectRemaining,
  selectSpent,
  selectTotalBudget,
} from "./features/budget/budgetSlice";
import { useDestinations } from "./api/destinations";
export default function App() {
  const dispatch = useDispatch();
  const [search, setSearch] = useState("");
  const [type, setType] = useState("All");

  const days = ["day-1", "day-2", "day-3"];

  const [selectedDay, setSelectedDay] = useState("day-1");
  const dayActivities = useSelector((state) =>
    selectActivitiesForDay(state, selectedDay),
  );
  const {
    data: destinations = [],
    isLoading,
    isError,
    error,
  } = useDestinations();
  const total = useSelector(selectTotalBudget);
  const spent = useSelector(selectSpent);
  const remaining = useSelector(selectRemaining);
  const isOverBudget = useSelector(selectIsOverBudget);

  const types = ["All", ...new Set(destinations.map((place) => place.type))];
  const visibleDestinations = destinations.filter((place) => {
    const matchesSearch = place.name
      .toLowerCase()
      .includes(search.toLowerCase());
    return matchesSearch && (type === "All" || place.type === type);
  });

  if (isLoading) return <main className="p-8">Loading destinations…</main>;
  if (isError) return <main className="p-8">Error: {error.message}</main>;

  return (
    <main className="mx-auto max-w-6xl p-6 text-slate-800">
      <header className="mb-8">
        <p className="font-semibold text-emerald-700">RWANDA EXPLORER</p>
        <h1 className="mt-2 text-4xl font-bold">Plan your Rwanda trip</h1>
        <p className="mt-2 text-slate-600">
          Explore destinations and build your itinerary.
        </p>
      </header>

      <section className="mb-8 rounded-2xl bg-emerald-50 p-5">
        <h2 className="text-xl font-semibold">Your budget · RWF</h2>
        <label className="mt-3 block">
          Total budget
          <input
            aria-label="Total budget in RWF"
            className="mt-1 block rounded-lg border p-2"
            type="number"
            min="0"
            value={total}
            onChange={(event) => dispatch(budgetAmountSet(event.target.value))}
          />
        </label>
        <p className="mt-3">
          Spent: {spent.toLocaleString()} RWF · Remaining:{" "}
          {remaining.toLocaleString()} RWF
        </p>
        {total > 0 && isOverBudget && (
          <p role="alert" className="mt-2 font-semibold text-red-700">
            You are over budget.
          </p>
        )}
      </section>

      <section
        className="my-8 rounded-2xl border p-5"
        aria-labelledby="itinerary-title"
      >
        <h2 id="itinerary-title" className="text-2xl font-bold">
          Your itinerary
        </h2>

        <label className="mt-3 block">
          Itinerary day
          <select
            className="ml-2 rounded-lg border p-2"
            value={selectedDay}
            onChange={(event) => setSelectedDay(event.target.value)}
          >
            {days.map((day) => (
              <option key={day} value={day}>
                {day.replace("-", " ")}
              </option>
            ))}
          </select>
        </label>

        {dayActivities.length === 0 ? (
          <p className="mt-4 text-slate-600">
            No activities planned for this day yet.
          </p>
        ) : (
          <ol className="mt-4 space-y-4">
            {dayActivities.map((activity, index) => (
              <li key={activity.id} className="rounded-xl bg-slate-50 p-4">
                <h3 className="font-semibold">{activity.title}</h3>
                <p>{activity.cost.toLocaleString()} RWF</p>

                <label className="mt-3 block">
                  Notes for {activity.title}
                  <textarea
                    className="mt-1 block w-full rounded-lg border p-2"
                    value={activity.notes}
                    onChange={(event) =>
                      dispatch(
                        activityNoteChanged({
                          id: activity.id,
                          notes: event.target.value,
                        }),
                      )
                    }
                  />
                </label>

                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    aria-label={`Move ${activity.title} up`}
                    disabled={index === 0}
                    className="rounded border px-3 py-1 disabled:opacity-40"
                    onClick={() =>
                      dispatch(
                        activityReordered({ id: activity.id, direction: -1 }),
                      )
                    }
                  >
                    ↑
                  </button>
                  <button
                    aria-label={`Move ${activity.title} down`}
                    disabled={index === dayActivities.length - 1}
                    className="rounded border px-3 py-1 disabled:opacity-40"
                    onClick={() =>
                      dispatch(
                        activityReordered({ id: activity.id, direction: 1 }),
                      )
                    }
                  >
                    ↓
                  </button>

                  <label>
                    <span className="sr-only">
                      Move {activity.title} to another day
                    </span>
                    <select
                      className="rounded border p-1"
                      value=""
                      onChange={(event) =>
                        dispatch(
                          activityMoved({
                            id: activity.id,
                            dayId: event.target.value,
                          }),
                        )
                      }
                    >
                      <option value="" disabled>
                        Move to another day
                      </option>
                      {days
                        .filter((day) => day !== selectedDay)
                        .map((day) => (
                          <option key={day} value={day}>
                            {day.replace("-", " ")}
                          </option>
                        ))}
                    </select>
                  </label>

                  <button
                    className="rounded border px-3 py-1 text-red-700"
                    onClick={() => dispatch(activityRemoved(activity.id))}
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section>
        <div className="mb-5 flex flex-wrap gap-3">
          <label>
            <span className="sr-only">Search destinations</span>
            <input
              className="rounded-lg border p-2"
              placeholder="Search destinations"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>

          <label>
            <span className="sr-only">Filter by type</span>
            <select
              className="rounded-lg border p-2"
              value={type}
              onChange={(event) => setType(event.target.value)}
            >
              {types.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
        </div>

        {visibleDestinations.length === 0 ? (
          <p>No destinations match your search.</p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleDestinations.map((place) => (
              <article
                key={place.id}
                className="rounded-2xl border p-5 shadow-sm"
              >
                <p className="text-sm font-semibold text-emerald-700">
                  {place.type}
                </p>
                <h2 className="mt-1 text-2xl font-bold">{place.name}</h2>
                <p className="mt-2 text-slate-600">{place.description}</p>

                <div className="mt-4 space-y-3">
                  {place.activities.map((activity) => (
                    <div
                      key={activity.id}
                      className="flex items-center justify-between gap-3 border-t pt-3"
                    >
                      <div>
                        <p className="font-medium">{activity.name}</p>
                        <p className="text-sm text-slate-600">
                          {activity.cost.toLocaleString()} RWF
                        </p>
                      </div>
                      <button
                        className="rounded-lg bg-emerald-700 px-3 py-2 text-white hover:bg-emerald-800 focus:outline-2 focus:outline-offset-2"
                        onClick={() =>
                          dispatch(
                            activityAdded({
                              dayId: selectedDay,
                              destinationId: place.id,
                              title: activity.name,
                              cost: activity.cost,
                              category: place.type,
                            }),
                          )
                        }
                      >
                        Add to Day 1
                      </button>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
