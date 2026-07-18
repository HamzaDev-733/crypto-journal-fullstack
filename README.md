# Crypto Journal

A modern full-stack cryptocurrency trading journal built with **React**, **Flask**, and **MySQL**.

The application allows users to register, log in securely, manage their crypto trades, view trading statistics, and provides an admin dashboard for platform management.

---

# Tech Stack

### Frontend
- React 18
- React Router
- Axios
- CSS3

### Backend
- Python 3
- Flask
- Flask-JWT-Extended
- SQLAlchemy
- Flask-Migrate

### Database
- MySQL 8.0

---

# Features

## User Features

- User Registration
- Secure JWT Authentication
- Login / Logout
- Profile Management
- Add Trades
- Edit Trades
- Delete Trades
- Trading History
- Performance Statistics
- News Section

---

## Admin Panel

- Admin Login
- Dashboard Overview
- Total Users
- Total Trades
- Total Trading Volume
- Active Users
- View All Users
- Suspend / Activate Users
- View All Trades

---

# Project Structure

```
Crypto_Journal/

│
├── Backend/
│   ├── app/
│   ├── build/
│   ├── config.py
│   ├── init_db.py
│   ├── run.py
│   └── requirements.txt
│
├── FrontEnd/
│   ├── src/
│   ├── public/
│   └── package.json
│
└── README.md
```

---

# Installation

## 1. Clone Repository

```bash
git clone https://github.com/YOUR_USERNAME/Crypto_Journal.git

cd Crypto_Journal
```

---

## 2. Backend Setup

```bash
cd Backend

python -m venv venv
```

### Windows

```bash
venv\Scripts\activate
```

### Install Dependencies

```bash
pip install -r requirements.txt
```

---

## 3. Configure Environment

Create a `.env` file inside the **Backend** folder.

Example:

```env
SECRET_KEY=your_secret_key

MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=your_password
MYSQL_DB=crypto_journal

JWT_SECRET_KEY=your_jwt_secret
```

---

## 4. Initialize Database

```bash
python init_db.py
```

This command will

- Create Database
- Create Tables
- Seed Default Admin Account

---

## 5. Run Application

```bash
python run.py
```

The application will automatically

- Start Flask Server
- Connect MySQL
- Serve the React Build
- Load APIs
- Load Admin Panel

Open

```
http://localhost:5000
```

---

# Default Admin

```
Email:
admin@cryptojournal.local

Password:
Admin@12345
```

(Change these values in `.env` for production.)

---

# API

Authentication

```
POST /api/auth/register

POST /api/auth/login

POST /api/auth/logout

GET /api/auth/me
```

Trades

```
GET /api/trades

POST /api/trades

DELETE /api/trades/<id>
```

Admin

```
GET /api/admin/stats

GET /api/admin/users

PATCH /api/admin/users/<id>/status

GET /api/admin/trades
```

News

```
GET /api/news
```

---

# Deployment

The application is configured to serve the React production build directly from Flask.

To create a production build:

```bash
cd FrontEnd

npm run build
```

Copy the generated **build** folder into:

```
Backend/build
```

Then simply run:

```bash
python run.py
```

The complete application (Frontend + Backend) will be available from a single URL.

---

# License

This project is developed for educational and portfolio purposes.
