# Crypto Journal — Frontend

A sidebar-driven crypto trading journal: analytics dashboard, trade ledger, and a full admin
panel — built to plug straight into a real backend.

## Getting started

```bash
npm install
cp .env.example .env      # point REACT_APP_API_URL at your backend
npm start
```

Then open http://localhost:3000. Without a backend running, you'll land on the sign-in
screen and stay there — that's expected, see **"This is backend-ready, not backend-included"**
below.

## Design system

**Palette:** Charcoal (surfaces), Lime (brand accent — buttons, active nav, profit figures),
Soft Gray (body text and structure). Loss figures use a muted coral (`--loss`), the one
functional exception to the three-color brief, since P&L needs a color that reads as "down"
at a glance.

**Type:** Space Grotesk for headings/brand, Inter for body text, JetBrains Mono for every
number — prices, stats, table figures — so it reads like a real trading terminal.

**Layout:** a persistent left sidebar (collapses to an off-canvas drawer under 992px) with a
glass topbar showing a status pill and live stats, modeled on the reference dashboard you
provided. The same `AppShell` / `Sidebar` / `Topbar` components power both the trader app and
the admin panel — only the nav sections and page content differ.

**Auth screen:** a single animated card with a Sign In / Sign Up tab switcher, underline-only
input fields, and a pill-shaped gradient button, modeled on the reference auth mockup.

## Pages

| Route | Page | Access |
|---|---|---|
| `/login`, `/register` | Sign in / Sign up (same component, different tab) | Public |
| `/` | Analytics dashboard — win rate, profit factor, Sharpe ratio, equity curve, win/loss donut | Authenticated |
| `/trades` | Order-ticket form + trade ledger + news feed | Authenticated |
| `/profile` | Account details + trading stats | Authenticated |
| `/admin` | Platform-wide stats + recent trade activity | Authenticated + `role: 'admin'` |
| `/admin/users` | User management table (search, suspend/activate) | Authenticated + `role: 'admin'` |
| `/admin/trades` | Every trade across every user | Authenticated + `role: 'admin'` |

Route guards (`src/routes/ProtectedRoute.jsx`, `src/routes/AdminRoute.jsx`) redirect to
`/login` if not authenticated, and non-admins away from `/admin/*`.

## This is backend-ready, not backend-included

Every network call goes through one Axios instance (`src/services/api.js`), which reads its
base URL from `REACT_APP_API_URL` and attaches a `Bearer` token from `localStorage` to every
request automatically. A 401 anywhere clears the session and drops the user back to
`/login`. Build a backend that matches the contract below and the whole app — including the
admin panel — comes alive with no frontend changes.

**Auth** (`src/services/AuthServices.js`)
```
POST /auth/login     { email, password }          -> { token, user }
POST /auth/register  { name, email, password }    -> { token, user }
GET  /auth/me         (Bearer token)               -> { user }
POST /auth/logout     (Bearer token)                -> 204
```
`user` shape expected app-wide: `{ id, name, email, role, createdAt }`. Set `role: "admin"`
to unlock the admin panel for that account.

**Trades** (`src/services/TradeService.js`) — all authenticated, scoped to the current user
```
GET    /trades       -> { trades: [{ id, coin, entry, exit }] }
POST   /trades         { coin, entry, exit }  -> { trade }
DELETE /trades/:id    -> 204
```

**News** (`src/services/NewsService.js`) — falls back to sample headlines if unreachable
```
GET /news -> { news: [{ title, source, url }] }
```

**Admin** (`src/services/AdminService.js`) — authenticated + `role: 'admin'`
```
GET   /admin/stats             -> { totalUsers, totalTrades, totalVolume, activeToday }
GET   /admin/users             -> { users: [{ id, name, email, createdAt, tradeCount, status }] }
PATCH /admin/users/:id/status   { status: 'active' | 'suspended' } -> { user }
GET   /admin/trades            -> { trades: [{ id, coin, entry, exit, userName, userEmail }] }
```

Every page that calls one of these shows a loading spinner while the request is in flight,
and a dismissible info banner if the backend isn't reachable yet — nothing crashes with a
blank screen while you're still building the API.

## Project structure

```
src/
├── App.js, Routes.js          # Router shell + route table (with guards)
├── index.js / index.css       # Entry point, design tokens, base styles
├── assets/style.css           # Shared brand primitives (.glass-card, .btn-lime, .status-pill…)
├── layouts/                    # Sidebar, Topbar, AppShell — shared by app + admin
├── components/                 # TradeForm, TradeList, EquityCurveChart, WinLossDonut, StatCard, NewsFeed
├── pages/                      # Dashboard, Trades, Profile, AuthPage
├── admin/pages/                # AdminDashboard, AdminUsers, AdminTrades
├── routes/                     # ProtectedRoute, AdminRoute
├── context/AuthContext.js      # Session state: user, token, login/register/logout
├── hooks/UseAuth.js            # useAuth() convenience hook
├── services/                   # api.js (Axios client) + one file per resource
└── config/nav.js               # Sidebar nav definitions for app vs. admin
```

## Notes

- The equity curve and win/loss donut are computed client-side from whatever trades the
  `/trades` endpoint returns — no separate analytics endpoint needed.
- Admin tables (`Users`, `Trades`) include a live search box filtering the already-fetched
  rows client-side; swap in server-side search/pagination if your user base grows large.
- `Profile`'s "Edit Profile" button is intentionally disabled with a note — wire it to a
  `PATCH /auth/me` endpoint once you have one.
