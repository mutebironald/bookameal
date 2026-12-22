# Book-A-Meal web client

The React app for Book-A-Meal. Customers order lunch from the menus local caterers publish; caterers run their kitchen from it. It talks to the Flask API in [Book-A-Meal](https://github.com/mutebironald/Book-A-Meal).

## What you can do

**Customers**
- Browse today's menu across every caterer, search it, filter by restaurant, and preview the rest of the week.
- Fill a cart, which is saved in the browser, with meals from several restaurants, add a note for the kitchen, and check out. You can browse without an account; you're asked to sign in at checkout.
- Track orders live (received → preparing → ready → completed) and cancel within 15 minutes.

**Caterers**
- See today's revenue, open orders, a 7-day revenue chart and best sellers on a dashboard.
- Manage meals: price, description, optional photo.
- Plan the weekly menu: tick meals per day, copy a day to weekdays or the whole week, then save.
- Work a live orders board (New → Preparing → Ready → Done) that refreshes on its own.

Old links from the previous version (`/userMenu`, `/adminlogin`, `/getMeals` and others) redirect to their new pages.

## Running it

Requires Node 20+ and Yarn 1. Start the API first (see its README; it listens on port 5001), then:

```sh
yarn install
yarn dev            # http://localhost:5173. /api is proxied to http://localhost:5001
```

To have something to click through, load the API's demo data with `flask --app run seed`. It prints the demo accounts, which all use the password `password123`.

| Command | What it does |
| --- | --- |
| `yarn dev` | Dev server with hot reload |
| `yarn test` | Vitest + Testing Library suite |
| `yarn coverage` | Tests with a coverage report |
| `yarn build` | Production build in `dist/` |
| `yarn preview` | Serve the production build locally |

For a production build that calls an API on another origin, set `VITE_API_URL` (see [.env.example](.env.example)). Or serve `dist/` from the API itself with its `FRONTEND_DIST` setting, so no CORS setup is needed.

## How it's built

- **Vite + React 19 + React Router 7.** No UI framework; the design system lives in [src/styles.css](src/styles.css).
- **State:** two small contexts, auth ([src/auth/AuthContext.jsx](src/auth/AuthContext.jsx)) and cart ([src/cart/](src/cart/)). Page data is loaded with a small `useAsync` hook that can poll.
- **API access:** [src/api/client.js](src/api/client.js) wraps `fetch`, attaches the bearer token, turns error responses into `ApiError` (with per-field messages for forms), and signs you out when the session expires.

```
src/
  api/          fetch client
  auth/         session context
  cart/         cart reducer (pure) + persisted context
  components/   layout, route guard, modal, toasts, shared UI
  pages/        landing, auth, customer/*, caterer/*
  lib/          formatting, useAsync
  test/         test setup and helpers
```
