"""Central configuration loaded from environment variables.

The `.env` file (see `.env.example`) is auto-loaded by python-dotenv
when the app starts. Every setting here is safe to override with an
environment variable at deploy time.
"""
import os
from datetime import timedelta
from dotenv import load_dotenv

load_dotenv()


def _env(name: str, default: str = "") -> str:
    """Read an env var, falling back to a default."""
    value = os.getenv(name)
    return value if value is not None and value != "" else default


class Config:
    # --- Flask ---------------------------------------------------------
    SECRET_KEY = _env("SECRET_KEY", "dev-secret-change-me")
    FLASK_ENV = _env("FLASK_ENV", "development")

    # --- MySQL / SQLAlchemy -------------------------------------------
    MYSQL_HOST = _env("MYSQL_HOST", "localhost")
    MYSQL_PORT = int(_env("MYSQL_PORT", "3306"))
    MYSQL_USER = _env("MYSQL_USER", "root")
    MYSQL_PASSWORD = _env("MYSQL_PASSWORD", "Hafizjan123")
    MYSQL_DB = _env("MYSQL_DB", "crypto_journal")

    SQLALCHEMY_DATABASE_URI = (
        f"mysql+pymysql://{MYSQL_USER}:{MYSQL_PASSWORD}"
        f"@{MYSQL_HOST}:{MYSQL_PORT}/{MYSQL_DB}?charset=utf8mb4"
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ENGINE_OPTIONS = {
        "pool_pre_ping": True,
        "pool_recycle": 280,
    }

    # --- JWT ----------------------------------------------------------
    JWT_SECRET_KEY = _env("JWT_SECRET_KEY", "dev-jwt-secret-change-me")
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(
        hours=int(_env("JWT_ACCESS_TOKEN_HOURS", "24"))
    )
    JWT_TOKEN_LOCATION = ["headers"]
    JWT_HEADER_NAME = "Authorization"
    JWT_HEADER_TYPE = "Bearer"

    # --- CORS ---------------------------------------------------------
    CORS_ORIGINS = [
        o.strip()
        for o in _env("CORS_ORIGINS", "http://localhost:3000").split(",")
        if o.strip()
    ]

    # --- Seed admin ---------------------------------------------------
    ADMIN_EMAIL = _env("ADMIN_EMAIL", "admin@cryptojournal.local")
    ADMIN_PASSWORD = _env("ADMIN_PASSWORD", "Admin@12345")
    ADMIN_NAME = _env("ADMIN_NAME", "Administrator")
