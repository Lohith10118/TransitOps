# TransitOps — Frontend

Smart Transport Operations Platform. React + Tailwind v4 + hand-built shadcn-style
UI primitives + GSAP animation, wired against a mock data layer that's designed
to be swapped for your team's real backend with minimal changes.

## Stack

- **React 19 + Vite** (JavaScript, not TS)
- **Tailwind CSS v4** — design tokens live in `src/index.css` under `@theme`
- **shadcn/ui-style primitives** — hand-written (no CLI dependency) in `src/components/ui`, built on Radix primitives
- **GSAP** — login hero scene, count-up KPIs, route progress, gear spinner
- **Recharts** — utilization trend + operational cost charts
- **react-router-dom v7** — routing + auth guard

## Getting started

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build to /dist
```

## Backend URL configuration

Set the backend base URL in a local `.env` file in the Frontend folder:

```env
VITE_API_BASE_URL=http://127.0.0.1:5000
```

If `VITE_API_BASE_URL` is not set, the frontend keeps using relative `/api`
requests and relies on the Vite dev proxy.

## Demo logins (password: `demo1234` for all)

| Role              | Email                 |
| ----------------- | --------------------- |
| Fleet Manager     | fleet@transitops.io   |
| Driver            | driver@transitops.io  |
| Safety Officer    | safety@transitops.io  |
| Financial Analyst | finance@transitops.io |

The login page has one-click buttons that fill these in for you.

## Project structure

```
src/
  components/
    ui/            shadcn-style primitives: button, card, input, dialog, select, table, tabs, badge, progress, label
    layout/        Sidebar, DashboardLayout (shell for all authenticated pages)
    dashboard/     KpiCard (count-up), FleetHealthBar (animated bars)
    trip/          RouteProgress (the moving-truck route bar)
    vehicle/       StatusBadge, DispatchTransition (Available -> Loading -> Moving -> On Trip)
    maintenance/   GearSpinner (rotating gear while a vehicle is In Shop)
  context/         AuthContext (login/logout, current user + role)
  routes/          ProtectedRoute (auth + RBAC guard)
  hooks/           useCountUp (GSAP-driven number tween)
  services/api.js  <-- THE FILE YOUR BACKEND TEAM CARES ABOUT (see below)
  data/mockData.js seed data for every entity in the spec
  pages/           one file per screen (Login, Dashboard, Vehicles, Drivers, Trips, Maintenance, Fuel & Expenses, Reports)
```

## Connecting the real backend

Every function in `src/services/api.js` currently reads/writes the in-memory
arrays in `src/data/mockData.js`, but each one has the exact shape of a real
API call: it's `async`, takes the same arguments a REST endpoint would, and
returns/throws the same way `fetch` does. To connect your teammates' backend:

1. Pick one function, e.g. `getVehicles()`.
2. Replace its body with a real call:
   ```js
   export async function getVehicles() {
     const res = await fetch("/api/vehicles");
     if (!res.ok) throw new ApiError("Failed to load vehicles.");
     return res.json();
   }
   ```
3. Nothing in any page needs to change - they all just call `getVehicles()`.

Do this one function at a time; the UI keeps working with mock data for
whatever you haven't migrated yet.

## Business rules already enforced in `services/api.js`

- Registration numbers must be unique (`createVehicle`)
- Retired / In Shop vehicles never appear in `getDispatchableVehicles()`
- Suspended drivers / expired licenses excluded from `getAssignableDrivers()`
- Cargo weight validated against vehicle max load in `createTrip`
- Dispatch/Complete/Cancel automatically flips vehicle + driver status
- Opening a maintenance record sets the vehicle to "In Shop"; closing it
  restores "Available" (unless the vehicle is Retired)

## The animation set (per your brief)

| Feature                                                                                 | Where                                                       | How                             |
| --------------------------------------------------------------------------------------- | ----------------------------------------------------------- | ------------------------------- |
| Road + driving truck + glowing headlights + drifting clouds + logo fade + card slide-up | `pages/LoginPage.jsx`                                       | GSAP timeline                   |
| KPI count-up numbers, staggered card fade-in                                            | `components/dashboard/KpiCard.jsx`                          | GSAP tween + stagger            |
| Fleet Health animated bars                                                              | `components/dashboard/FleetHealthBar.jsx`                   | Radix Progress + CSS transition |
| Dispatch: Available -> Loading... -> Moving... -> On Trip                               | `components/vehicle/StatusBadge.jsx` (`DispatchTransition`) | timed state machine             |
| Trip route with a moving truck icon                                                     | `components/trip/RouteProgress.jsx`                         | GSAP `x` tween along the track  |
| Maintenance gear rotation                                                               | `components/maintenance/GearSpinner.jsx`                    | GSAP infinite rotate            |
| Self-drawing charts                                                                     | `pages/DashboardPage.jsx`, `pages/ReportsPage.jsx`          | Recharts built-in animation     |

## Design tokens

Night control-room palette (not the default cream/terracotta or neon-dark
look) - see `@theme` in `src/index.css`:

- `--color-base` `#0b1220`, `--color-surface` `#141b2d` - navy backdrop
- `--color-amber` `#f5a524` - primary actions, headlights, "on trip"
- `--color-teal` `#22d3c7` - active/available/success
- `--color-danger` `#f1595c` - suspended/maintenance/alerts
- Type: **Space Grotesk** (display), **Inter** (body), **JetBrains Mono** (data/plates/IDs)

## Known gaps / bonus features not yet built

PDF export, email reminders for expiring licenses, document management, dark
mode toggle (the whole app is dark-mode-only right now), and drag/sort on
tables are not implemented - flagged as bonus items in the spec, so left for
if you have time left in the hackathon.
