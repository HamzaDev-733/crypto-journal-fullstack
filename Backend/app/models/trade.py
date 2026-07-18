"""Trade model.

Matches the shape the React frontend already expects:
    id, coin, entry, exit, createdAt
For admin views we also expose userName / userEmail.
"""
from datetime import datetime
from ..extensions import db


class Trade(db.Model):
    __tablename__ = "trades"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    coin = db.Column(db.String(40), nullable=False)
    entry = db.Column(db.Numeric(20, 8), nullable=False)
    exit = db.Column(db.Numeric(20, 8), nullable=False)
    created_at = db.Column(
        db.DateTime, nullable=False, default=datetime.utcnow, index=True
    )

    # ------------------------------------------------------------------
    # Serialization
    # ------------------------------------------------------------------
    def to_dict(self, include_user: bool = False) -> dict:
        # Numeric -> float so JSON serializes cleanly and the frontend
        # can do arithmetic on it without any parsing dance.
        payload = {
            "id": self.id,
            "coin": self.coin,
            "entry": float(self.entry) if self.entry is not None else 0.0,
            "exit": float(self.exit) if self.exit is not None else 0.0,
            "createdAt": self.created_at.isoformat() + "Z" if self.created_at else None,
        }
        if include_user and self.user is not None:
            payload.update(
                {
                    "userId": self.user.id,
                    "userName": self.user.name,
                    "userEmail": self.user.email,
                }
            )
        return payload

    def __repr__(self) -> str:
        return f"<Trade {self.id} {self.coin} user={self.user_id}>"
