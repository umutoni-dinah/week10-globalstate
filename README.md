# Rwanda Explorer Trips

**Student:** Umutoni Dinah  
**Course:** Advanced Frontend Web Development

A responsive Rwanda trip planner for exploring destinations, building a multi-day itinerary, tracking a budget, and completing a simulated booking.

## Links

- **Repository:** https://github.com/umutoni-dinah/week10-globalstate
- **Live app:** https://umutoni-dinah.github.io/week10-globalstate/
- **Video walkthrough:** Add the Unlisted YouTube or viewable Google Drive link here before submission.

## Features

- Destination data loaded from a static JSON API with TanStack Query.
- Search, type filter, loading/error/empty states.
- Multi-day itinerary with add, remove, reorder, move, and notes.
- Budget totals derived with memoized selectors; RWF/USD display uses a fixed demo rate of 1 USD = 1,300 RWF.
- Simulated checkout with traveller, review, and confirmation steps; 20% random failure and retry.
- Fake authentication with logout reset, theme and currency preferences.
- Itinerary, budget, and preferences persist across refresh; authentication and booking state reset.

## State plan

| State | Kind | Tool | Why |
|---|---|---|---|
| Destination list and query cache | Server | TanStack Query | Fetched from the static JSON API; never copied into Redux. |
| Destination search text | Local UI | React useState | Used only by the browse screen. |
| Destination type filter | URL | URL search parameter | Shareable and restorable from the URL. |
| Selected itinerary day | Local UI | React useState | Controls the day currently being viewed or added to. |
| Itinerary activities and notes | Global client | Redux Toolkit itinerary slice | Shared across itinerary, budget, and checkout; persisted. |
| Total budget | Global client | Redux Toolkit budget slice | Shared across cards and summary; saved in RWF and persisted. |
| Spent, remaining, over-budget, and progress | Derived client state | createSelector | Computed from itinerary costs and the budget instead of stored twice. |
| Theme and currency preference | Global client | Redux Toolkit preferences slice | Used throughout the app and persisted. |
| Fake signed-in user | Global client | Auth Context | Small auth concern; not persisted; logout dispatches session/ended. |
| Checkout name/email draft | Local UI | React useState | Temporary form values before they are submitted. |
| Saved traveller, checkout step/status/error/reference | Global client | Redux booking slice and createAsyncThunk | Shared across checkout steps; intentionally not persisted. |

## Redux data flow: add an activity

~~~mermaid
flowchart LR
  A[Destination activity button] --> B[activityAdded prepare callback creates ID]
  B --> C[Itinerary reducer adds activity to selected day]
  C --> D[Itinerary selector returns ordered day activities]
  C --> E[Budget selectors derive spent and remaining]
  D --> F[Itinerary UI]
  E --> G[Budget UI]
~~~

## Slices, actions, and selectors

- **Itinerary:** activityAdded, activityRemoved, activityMoved, activityReordered, activityNoteChanged, itineraryCleared; selectors selectActivities and selectActivitiesForDay.
- **Budget:** budgetAmountSet; selectors selectTotalBudget, selectSpent, selectRemaining, selectIsOverBudget.
- **Preferences:** themeChanged, currencyChanged; selectors selectTheme and selectCurrency.
- **Booking:** travellerDetailsSaved, bookingStepChanged, bookingCancelled; thunk bookingSubmitted; selectors for traveller, step, status, error, and reference.

## Checkout state machine

idle → submitting → succeeded or failed. A failed request stays on the review step so the traveller can retry. Success displays the booking reference and clears the itinerary through an extraReducer. Logout resets both itinerary and booking state through the shared session/ended action.

## Context vs Redux: what I learned

Context works well for the small authentication concern because the signed-in user is read by the header and logout behavior. Redux is a better fit for itinerary, budget, preferences, and booking because several screens need to read or update them. Redux Toolkit gives reducers clear event names and handles immutable updates. Selectors keep budget totals derived instead of storing duplicate values. The store subscription persists only itinerary, budget, and preferences. Keeping server destinations in TanStack Query avoids mixing fetched data with the client-created trip.

## Screenshots to add

Save screenshots in docs/screenshots/ and add them here before submission:

- Desktop browse and itinerary
- Mobile layout at 360 px
- Over-budget state
- Booking success and failure
- Redux DevTools action history and state diff

## Run locally

~~~sh
npm install
npm run dev
~~~

Run the reducer and selector tests with npm test. Create a production build with npm run build.
