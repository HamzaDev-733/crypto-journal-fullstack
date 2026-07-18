"""Authentication routes.

Matches the endpoints declared in FrontEnd/src/services/AuthServices.js:
    POST /api/auth/register  { name, email, password }        -> { token, user }
    POST /api/auth/login     { email, password }              -> { token, user }
    GET  /api/auth/me        (Bearer token)                   -> { user }
    POST /api/auth/logout    (Bearer token)                   -> 204
"""
from datetime import datetime
from flask import Blueprint, request, jsonify
from flask_jwt_extended import (
    create_access_token,
    get_jwt,
    jwt_required,
)
from sqlalchemy.exc import IntegrityError

from ..extensions import db
from ..models import User, TokenBlocklist
from ..utils.decorators import user_required
from ..utils.validators import validate_register, validate_login

bp = Blueprint("auth", __name__, url_prefix="/api/auth")


def _issue_token(user: User) -> str:
    """Create a JWT whose subject is the user's numeric id (as string)."""
    return create_access_token(identity=str(user.id))


@bp.post("/register")
def register():
    data, errors = validate_register(request.get_json(silent=True) or {})
    if errors:
        return jsonify({"message": " ".join(errors), "status": 422}), 422

    if User.query.filter_by(email=data["email"]).first():
        return jsonify({"message": "An account with that email already exists.", "status": 409}), 409

    user = User(name=data["name"], email=data["email"], role="user", status="active")
    user.set_password(data["password"])
    db.session.add(user)
    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify({"message": "Could not register that account.", "status": 409}), 409

    token = _issue_token(user)
    return jsonify({"token": token, "user": user.to_dict()}), 201


@bp.post("/login")
def login():
    data, errors = validate_login(request.get_json(silent=True) or {})
    if errors:
        return jsonify({"message": " ".join(errors), "status": 422}), 422

    user = User.query.filter_by(email=data["email"]).first()
    if not user or not user.check_password(data["password"]):
        return jsonify({"message": "Invalid email or password.", "status": 401}), 401

    if user.status != "active":
        return jsonify({"message": "This account has been suspended.", "status": 403}), 403

    user.last_login_at = datetime.utcnow()
    db.session.commit()

    token = _issue_token(user)
    return jsonify({"token": token, "user": user.to_dict()}), 200


@bp.get("/me")
@user_required
def me(current_user):
    return jsonify({"user": current_user.to_dict()}), 200


@bp.post("/logout")
@jwt_required()
def logout():
    """Revoke the current token by adding its jti to the blocklist."""
    jti = get_jwt().get("jti")
    if jti and not TokenBlocklist.query.filter_by(jti=jti).first():
        db.session.add(TokenBlocklist(jti=jti))
        db.session.commit()
    return "", 204
