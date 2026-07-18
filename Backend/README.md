# Crypto Journal — Flask + MySQL Backend

This is the backend for the `FrontEnd/` React app. It implements
exactly the API surface the frontend declares in
`FrontEnd/src/services/*.js`, so **no frontend code needed to change**.

---

## 1. Tech stack

- **Python 3.10+**
- **Flask 3** — HTTP framework
- **Flask-SQLAlchemy** + **PyMySQL** — MySQL access
- **Flask-JWT-Extended** — Bearer-token auth (JWT)
- **Flask-CORS** — CORS for the React dev server
- **Flask-Migrate** — optional Alembic migrations
- **Werkzeug** — password hashing

Everything is pinned in `requirements.txt`.

---

## 2. API surface (matches the frontend contract)

| Method   | Endpoint                              | Auth         | Body / Notes                          |
|----------|---------------------------------------|--------------|---------------------------------------|
| POST     | `/api/auth/register`                  | public       | `{ name, email, password }`           |
| POST     | `/api/auth/login`                     | public       | `{ email, password }`                 |
| GET      | `/api/auth/me`                        | user         | —                                     |
| POST     | `/api/auth/logout`                    | user         | revokes current JWT                   |
| GET      | `/api/trades`                         | user         | current user's trades                 |
| POST     | `/api/trades`                         | user         | `{ coin, entry, exit }`               |
| DELETE   | `/api/trades/<id>`                    | user         | —                                     |
| GET      | `/api/admin/stats`                    | admin        | `{ totalUsers, totalTrades, ... }`    |
| GET      | `/api/admin/users`                    | admin        | all registered users                  |
| PATCH    | `/api/admin/users/<id>/status`        | admin        | `{ status: "active" \| "suspended" }` |
| GET      | `/api/admin/trades`                   | admin        | every user's trades (with name/email) |
| GET      | `/api/news`                           | public       | live headlines w/ fallback            |
| GET      | `/api/health`                         | public       | health check                          |

All authenticated endpoints expect `Authorization: Bearer <token>`, which
the frontend's `api.js` already attaches automatically.

---

## 3. Setup (one-time)

### 3.1 Install MySQL and start it
Make sure `mysql` server is running locally (or point the config at a
remote host). Create a user that can `CREATE DATABASE` — or create the
DB yourself:

```sql
CREATE DATABASE crypto_journal CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 3.2 Python environment

```bash
cd Backend
python -m venv .venv

# Windows
.venv\Scripts\activate
# macOS / Linux
source .venv/bin/activate

pip install -r requirements.txt
```

### 3.3 Environment variables

```bash
cp .env.example .env
# then edit .env — fill in MYSQL_PASSWORD, and change the SECRET_KEY /
# JWT_SECRET_KEY to long random strings.
```

### 3.4 Initialize the database

```bash
python init_db.py
```

This creates the database (if missing), all tables, and a default admin
user using the credentials from `.env` (`ADMIN_EMAIL` / `ADMIN_PASSWORD`).

---

## 4. Run

```bash
python run.py
```

The API is now live at `http://localhost:5000`. The React app in
`../FrontEnd` already points here via `REACT_APP_API_URL` in its
`.env` file.

Quick smoke test:

```bash
curl http://localhost:5000/api/health
```

---

## 5. Connecting the frontend

Nothing to edit in the frontend. Its `.env.example` already contains:

```
REACT_APP_API_URL=http://localhost:5000/api
```

Just copy it to `FrontEnd/.env`, then in `FrontEnd/` run:

```bash
npm install
npm start
```

React opens on `http://localhost:3000`, which is in the default CORS
allow-list on the backend.

### First login

Use the admin credentials from `Backend/.env`:

- Email: `admin@cryptojournal.local`
- Password: `Admin@12345`

Regular users can register through the frontend's Sign Up form.

---

## 6. Project layout

```
Backend/
├── app/
│   ├── __init__.py          # Flask app factory + JWT hooks + admin seed
│   ├── extensions.py        # db / jwt / cors / migrate singletons
│   ├── models/
│   │   ├── user.py
│   │   ├── trade.py
│   │   └── token_blocklist.py
│   ├── routes/
│   │   ├── auth.py          # /api/auth/*
│   │   ├── trades.py        # /api/trades/*
│   │   ├── admin.py         # /api/admin/*
│   │   └── news.py          # /api/news
│   └── utils/
│       ├── decorators.py    # @user_required / @admin_required
│       ├── errors.py        # unified JSON error responses
│       └── validators.py    # request-body validation
├── config.py                # loads .env into Config class
├── init_db.py               # one-shot DB bootstrap
├── run.py                   # dev server entrypoint
├── requirements.txt
├── .env.example
└── README.md
```

---

## 7. Troubleshooting

| Symptom | Fix |
|--------|-----|
| `ModuleNotFoundError: pymysql` | Run `pip install -r requirements.txt` in the active venv |
| `Access denied for user ...` at startup | Check `MYSQL_USER` / `MYSQL_PASSWORD` in `.env` |
| `Unknown database 'crypto_journal'` | Run `python init_db.py`, or create the DB by hand |
| Frontend gets CORS error | Confirm `CORS_ORIGINS` in `.env` includes `http://localhost:3000` |
| 401 on every request | Frontend token was cleared — log in again |
| Admin console is empty | Log in as the seeded admin (see section 5), not a regular user |

---

## 8. Notes on design decisions

- **JWT identity is stored as a string** (`str(user.id)`) because
  Flask-JWT-Extended v4 requires the `sub` claim to be a string. The
  route decorators cast it back to `int` before looking up the user.
- **Logout is a real revocation** — the current token's `jti` is
  written to `token_blocklist`, so a stolen token stops working
  immediately, not just when it expires.
- **`totalVolume`** in the admin stats intentionally mirrors the
  frontend's own definition (`"Sum of entry prices"`), so the label
  the user sees stays truthful.
- **`/api/news`** hits CoinGecko without an API key and falls back to
  a static list on any error, so the Dashboard never renders empty.
