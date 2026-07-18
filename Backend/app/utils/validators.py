"""Lightweight request-body validators.

We keep them explicit rather than pulling in a schema library — the
API surface is small enough that inline checks are clearer.
"""
import re

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def validate_register(payload: dict):
    errors = []
    name = (payload.get("name") or "").strip()
    email = (payload.get("email") or "").strip().lower()
    password = payload.get("password") or ""

    if len(name) < 2:
        errors.append("Name must be at least 2 characters long.")
    if len(name) > 120:
        errors.append("Name must be at most 120 characters long.")
    if not EMAIL_RE.match(email):
        errors.append("A valid email is required.")
    if len(password) < 6:
        errors.append("Password must be at least 6 characters long.")

    return {"name": name, "email": email, "password": password}, errors


def validate_login(payload: dict):
    errors = []
    email = (payload.get("email") or "").strip().lower()
    password = payload.get("password") or ""

    if not EMAIL_RE.match(email):
        errors.append("A valid email is required.")
    if not password:
        errors.append("Password is required.")

    return {"email": email, "password": password}, errors


def validate_trade(payload: dict):
    errors = []
    coin = (payload.get("coin") or "").strip()

    def _num(v, label):
        try:
            return float(v)
        except (TypeError, ValueError):
            errors.append(f"{label} must be a number.")
            return None

    entry = _num(payload.get("entry"), "Entry price")
    exit_price = _num(payload.get("exit"), "Exit price")

    if len(coin) < 1 or len(coin) > 40:
        errors.append("Coin name must be between 1 and 40 characters.")
    if entry is not None and entry < 0:
        errors.append("Entry price cannot be negative.")
    if exit_price is not None and exit_price < 0:
        errors.append("Exit price cannot be negative.")

    return {"coin": coin, "entry": entry, "exit": exit_price}, errors
