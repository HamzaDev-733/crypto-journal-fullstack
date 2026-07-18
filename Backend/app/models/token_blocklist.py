"""Revoked JWT ids.

Used to implement real logout: on `POST /auth/logout` we insert the
current token's `jti` here so `/auth/me` (and any other protected
endpoint) will reject it on the next call.
"""
from datetime import datetime
from ..extensions import db


class TokenBlocklist(db.Model):
    __tablename__ = "token_blocklist"

    id = db.Column(db.Integer, primary_key=True)
    jti = db.Column(db.String(36), nullable=False, unique=True, index=True)
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)
