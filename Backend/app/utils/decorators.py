"""Auth-related helpers used by the route modules."""
from functools import wraps
from flask import jsonify
from flask_jwt_extended import get_jwt_identity, verify_jwt_in_request

from ..models import User


def _load_current_user():
    """Resolve the JWT identity to a User row (or None)."""
    identity = get_jwt_identity()
    if identity is None:
        return None
    try:
        user_id = int(identity)
    except (TypeError, ValueError):
        return None
    return User.query.get(user_id)


def admin_required(fn):
    """Route decorator: requires a valid JWT AND role == 'admin'."""

    @wraps(fn)
    def wrapper(*args, **kwargs):
        verify_jwt_in_request()
        user = _load_current_user()
        if user is None:
            return jsonify({"message": "User no longer exists", "status": 401}), 401
        if user.status != "active":
            return jsonify({"message": "Account is suspended", "status": 403}), 403
        if user.role != "admin":
            return jsonify({"message": "Admin access required", "status": 403}), 403
        return fn(*args, current_user=user, **kwargs)

    return wrapper


def user_required(fn):
    """Route decorator: requires a valid JWT + active account."""

    @wraps(fn)
    def wrapper(*args, **kwargs):
        verify_jwt_in_request()
        user = _load_current_user()
        if user is None:
            return jsonify({"message": "User no longer exists", "status": 401}), 401
        if user.status != "active":
            return jsonify({"message": "Account is suspended", "status": 403}), 403
        return fn(*args, current_user=user, **kwargs)

    return wrapper
