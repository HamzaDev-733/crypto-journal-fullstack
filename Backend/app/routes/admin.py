"""Admin routes.

Matches FrontEnd/src/services/AdminService.js:
    GET   /api/admin/stats            -> { totalUsers, totalTrades, totalVolume, activeToday }
    GET   /api/admin/users            -> { users: [...] }
    PATCH /api/admin/users/:id/status { status } -> { user }
    GET   /api/admin/trades           -> { trades: [...] }  (with userName / userEmail)
"""
from datetime import datetime, timedelta
from flask import Blueprint, request, jsonify
from sqlalchemy import func

from ..extensions import db
from ..models import User, Trade
from ..utils.decorators import admin_required

bp = Blueprint("admin", __name__, url_prefix="/api/admin")


@bp.get("/stats")
@admin_required
def admin_stats(current_user):
    total_users = db.session.query(func.count(User.id)).scalar() or 0
    total_trades = db.session.query(func.count(Trade.id)).scalar() or 0

    # "Total Volume" in the frontend = sum of entry prices. We keep the
    # same interpretation so the StatCard label stays truthful.
    total_volume = db.session.query(func.coalesce(func.sum(Trade.entry), 0)).scalar()
    total_volume = float(total_volume) if total_volume is not None else 0.0

    since = datetime.utcnow() - timedelta(hours=24)
    active_today = (
        db.session.query(func.count(User.id))
        .filter(User.last_login_at.isnot(None), User.last_login_at >= since)
        .scalar()
        or 0
    )

    return (
        jsonify(
            {
                "totalUsers": int(total_users),
                "totalTrades": int(total_trades),
                "totalVolume": round(total_volume, 2),
                "activeToday": int(active_today),
            }
        ),
        200,
    )


@bp.get("/users")
@admin_required
def admin_users(current_user):
    users = User.query.order_by(User.created_at.desc()).all()
    return jsonify({"users": [u.to_dict() for u in users]}), 200


@bp.patch("/users/<int:user_id>/status")
@admin_required
def admin_update_user_status(current_user, user_id):
    payload = request.get_json(silent=True) or {}
    status = (payload.get("status") or "").strip().lower()
    if status not in {"active", "suspended"}:
        return (
            jsonify({"message": "Status must be 'active' or 'suspended'.", "status": 422}),
            422,
        )

    target = User.query.get(user_id)
    if target is None:
        return jsonify({"message": "User not found.", "status": 404}), 404

    # Safety rail: an admin cannot suspend themselves — otherwise they
    # could lock themselves out of their own console.
    if target.id == current_user.id and status == "suspended":
        return (
            jsonify({"message": "You cannot suspend your own admin account.", "status": 400}),
            400,
        )

    target.status = status
    db.session.commit()
    return jsonify({"user": target.to_dict()}), 200


@bp.get("/trades")
@admin_required
def admin_trades(current_user):
    trades = Trade.query.order_by(Trade.created_at.desc(), Trade.id.desc()).all()
    return jsonify({"trades": [t.to_dict(include_user=True) for t in trades]}), 200
