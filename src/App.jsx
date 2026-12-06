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
import {
  currencyChanged,
  selectCurrency,
  selectTheme,
  themeChanged,
} from "./features/preferences/preferencesSlice";

import {
  bookingCancelled,
  bookingStepChanged,
  bookingSubmitted,
  selectBookingError,
  selectBookingReference,
  selectBookingStatus,
  selectBookingStep,
  selectTraveller,
  travellerDetailsSaved,
} from "./features/booking/bookingSlice";
import { selectActivities } from "./features/itinerary/itinerarySlice";
import { useDestinations } from "./api/destinations";
import { useAuth } from "./context/AuthContext";

const RWF_PER_USD = 1300;

function formatMoney(amount, currency) {
  const value = currency === "USD" ? amount / RWF_PER_USD : amount;

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    currencyDisplay: "code",
    maximumFractionDigits: currency === "USD" ? 2 : 0,
  }).format(value);
}
export default function App() {
  const { user, login, logout } = useAuth();
  const [travellerName, setTravellerName] = useState("");
  const [travellerEmail, setTravellerEmail] = useState("");
  const dispatch = useDispatch();
  const [search, setSearch] = useState("");
  const [type, setType] = useState(() => {
    return new URLSearchParams(window.location.search).get("type") || "All";
  });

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

  const theme = useSelector(selectTheme);
  const currency = useSelector(selectCurrency);

  const types = ["All", ...new Set(destinations.map((place) => place.type))];
  const activities = useSelector(selectActivities);
  const traveller = useSelector(selectTraveller);
  const bookingStep = useSelector(selectBookingStep);
  const bookingStatus = useSelector(selectBookingStatus);
  const bookingError = useSelector(selectBookingError);
  const bookingReference = useSelector(selectBookingReference);

  const [checkoutName, setCheckoutName] = useState("");
  const [checkoutEmail, setCheckoutEmail] = useState("");

  const visibleDestinations = destinations.filter((place) => {
    const matchesSearch = place.name
      .toLowerCase()
      .includes(search.toLowerCase());

    return matchesSearch && (type === "All" || type === place.type);
  });
  const budgetProgress =
    total > 0 ? Math.min(100, Math.round((spent / total) * 100)) : 0;

  function handleTypeChange(nextType) {
    setType(nextType);
    const params = new URLSearchParams(window.location.search);
    if (nextType === "All") params.delete("type");
    else params.set("type", nextType);
    const query = params.toString();
    const nextUrl = `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`;
    window.history.replaceState({}, "", nextUrl);
  }
  if (isLoading) return <main className="p-8">Loading destinations…</main>;
  if (isError) return <main className="p-8">Error: {error.message}</main>;

  return (
    <main
      className={`app-shell mx-auto max-w-6xl p-6 text-slate-800 ${
        theme === "dark" ? "app-shell-dark" : ""
      }`}
    >
      <header className="mb-8">
        <p className="font-semibold text-emerald-700">RWANDA EXPLORER</p>
        <h1 className="mt-2 text-4xl font-bold">Plan your Rwanda trip</h1>
        <p className="mt-2 text-slate-600">
          Explore destinations and build your itinerary.
        </p>
        {user ? (
          <div className="mt-4 flex items-center gap-3">
            <p>Signed in as {user.name}</p>
            <button className="rounded-lg border px-3 py-2" onClick={logout}>
              Log out
            </button>
          </div>
        ) : (
          <form
            className="mt-4 flex flex-wrap items-end gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              login({ name: travellerName, email: travellerEmail });
            }}
          >
            <label>
              Name
              <input
                className="ml-2 rounded-lg border p-2"
                required
                value={travellerName}
                onChange={(event) => setTravellerName(event.target.value)}
              />
            </label>
            <label>
              Email
              <input
                className="ml-2 rounded-lg border p-2"
                type="email"
                required
                value={travellerEmail}
                onChange={(event) => setTravellerEmail(event.target.value)}
              />
            </label>
            <button className="rounded-lg bg-emerald-700 px-4 py-2 text-white">
              Log in
            </button>
          </form>
        )}
        <div className="mt-5 flex flex-wrap items-end gap-3">
          <label>
            Theme
            <select
              className="ml-2 rounded-lg border p-2"
              value={theme}
              onChange={(event) => dispatch(themeChanged(event.target.value))}
            >
              <option value="light">Pastel light</option>
              <option value="dark">Cozy dark</option>
            </select>
          </label>

          <label>
            Currency
            <select
              className="ml-2 rounded-lg border p-2"
              value={currency}
              onChange={(event) =>
                dispatch(currencyChanged(event.target.value))
              }
            >
              <option value="RWF">RWF</option>
              <option value="USD">USD</option>
            </select>
          </label>

          <p className="text-sm">Demo rate: 1 USD = 1,300 RWF</p>
        </div>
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
          Spent: {formatMoney(spent, currency)} · Remaining:{" "}
          {formatMoney(remaining, currency)}
        </p>
        <div
          className="mt-3 h-3 overflow-hidden rounded-full bg-white/70"
          role="progressbar"
          aria-label="Budget used"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={budgetProgress}
        >
          <div
            className="h-full rounded-full bg-emerald-700 transition-all"
            style={{ width: `${budgetProgress}%` }}
          />
        </div>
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
                <p> {formatMoney(activity.cost, currency)} </p>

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

      <section
        className="my-8 rounded-2xl border p-5"
        aria-labelledby="checkout-title"
      >
        <h2 id="checkout-title" className="text-2xl font-bold">
          Checkout
        </h2>

        <p className="mt-2" aria-live="polite">
          {bookingStatus === "submitting" ? "Submitting your booking…" : ""}
        </p>

        {bookingStep === "traveller" && (
          <form
            className="mt-4 space-y-3"
            onSubmit={(event) => {
              event.preventDefault();
              dispatch(
                travellerDetailsSaved({
                  name: checkoutName,
                  email: checkoutEmail,
                }),
              );
            }}
          >
            <label className="block">
              Traveller name
              <input
                className="mt-1 block rounded-lg border p-2"
                required
                value={checkoutName}
                onChange={(event) => setCheckoutName(event.target.value)}
              />
            </label>

            <label className="block">
              Traveller email
              <input
                className="mt-1 block rounded-lg border p-2"
                type="email"
                required
                value={checkoutEmail}
                onChange={(event) => setCheckoutEmail(event.target.value)}
              />
            </label>

            {activities.length === 0 && (
              <p>Add an activity to your itinerary before checking out.</p>
            )}

            <button
              className="rounded-lg bg-emerald-700 px-4 py-2 text-white disabled:opacity-50"
              type="submit"
              disabled={activities.length === 0}
            >
              Review booking
            </button>
          </form>
        )}

        {bookingStep === "review" && (
          <div className="mt-4">
            <p>
              Traveller: {traveller.name} · {traveller.email}
            </p>

            <ul className="my-3 list-inside list-disc">
              {activities.map((activity) => (
                <li key={activity.id}>
                  {activity.title} — {formatMoney(activity.cost, currency)}
                </li>
              ))}
            </ul>

            <p>Total: {formatMoney(spent, currency)}</p>

            {bookingError && <p role="alert">{bookingError}</p>}

            <div className="mt-4 flex gap-3">
              <button
                className="rounded-lg border px-4 py-2"
                type="button"
                onClick={() => dispatch(bookingStepChanged("traveller"))}
              >
                Back
              </button>

              <button
                className="rounded-lg bg-emerald-700 px-4 py-2 text-white disabled:opacity-50"
                type="button"
                disabled={bookingStatus === "submitting"}
                onClick={() => dispatch(bookingSubmitted())}
              >
                {bookingStatus === "failed" ? "Try again" : "Confirm booking"}
              </button>
            </div>
          </div>
        )}

        {bookingStep === "confirmation" && (
          <div className="mt-4" aria-live="polite">
            <p className="font-semibold">Your booking is confirmed!</p>
            <p>Reference: {bookingReference}</p>
            <button
              className="mt-3 rounded-lg border px-4 py-2"
              type="button"
              onClick={() => dispatch(bookingCancelled())}
            >
              Plan another trip
            </button>
          </div>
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
              onChange={(event) => handleTypeChange(event.target.value)}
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
                          {formatMoney(activity.cost, currency)}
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
                        Add to {selectedDay.replace("-", " ")}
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
