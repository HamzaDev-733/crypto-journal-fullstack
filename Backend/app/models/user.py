"""User model.

Frontend expects these fields on the `user` object it stores in
localStorage and reads from `/auth/me`:
    id, name, email, role ("admin" | "user"), status ("active" | "suspended"),
    createdAt (ISO string)
"""
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash
from ..extensions import db


class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(190), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(20), nullable=False, default="user")  # "user" | "admin"
    status = db.Column(db.String(20), nullable=False, default="active")  # "active" | "suspended"
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)
    last_login_at = db.Column(db.DateTime, nullable=True)

    trades = db.relationship(
        "Trade",
        backref="user",
        lazy="dynamic",
        cascade="all, delete-orphan",
    )

    # ------------------------------------------------------------------
    # Password helpers
    # ------------------------------------------------------------------
    def set_password(self, raw_password: str) -> None:
        self.password_hash = generate_password_hash(raw_password)

    def check_password(self, raw_password: str) -> bool:
        return check_password_hash(self.password_hash, raw_password)

    # ------------------------------------------------------------------
    # Serialization — matches the shape the React app consumes.
    # ------------------------------------------------------------------
    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "role": self.role,
            "status": self.status,
            "createdAt": self.created_at.isoformat() + "Z" if self.created_at else None,
            "lastLoginAt": (
                self.last_login_at.isoformat() + "Z" if self.last_login_at else None
            ),
        }

    def __repr__(self) -> str:
        return f"<User {self.id} {self.email} ({self.role})>"
