"""Trade routes (per-user).

Matches FrontEnd/src/services/TradeService.js:
    GET    /api/trades       -> { trades: [...] }
    POST   /api/trades       { coin, entry, exit } -> { trade }
    DELETE /api/trades/:id   -> 204
"""
from flask import Blueprint, request, jsonify

from ..extensions import db
from ..models import Trade
from ..utils.decorators import user_required
from ..utils.validators import validate_trade

bp = Blueprint("trades", __name__, url_prefix="/api/trades")


@bp.get("")
@user_required
def list_trades(current_user):
    trades = (
        Trade.query.filter_by(user_id=current_user.id)
        .order_by(Trade.created_at.desc(), Trade.id.desc())
        .all()
    )
    return jsonify({"trades": [t.to_dict() for t in trades]}), 200


@bp.post("")
@user_required
def create_trade(current_user):
    data, errors = validate_trade(request.get_json(silent=True) or {})
    if errors:
        return jsonify({"message": " ".join(errors), "status": 422}), 422

    trade = Trade(
        user_id=current_user.id,
        coin=data["coin"],
        entry=data["entry"],
        exit=data["exit"],
    )
    db.session.add(trade)
    db.session.commit()
    return jsonify({"trade": trade.to_dict()}), 201


@bp.delete("/<int:trade_id>")
@user_required
def delete_trade(current_user, trade_id):
    trade = Trade.query.filter_by(id=trade_id, user_id=current_user.id).first()
    if trade is None:
        return jsonify({"message": "Trade not found.", "status": 404}), 404
    db.session.delete(trade)
    db.session.commit()
    return "", 204
