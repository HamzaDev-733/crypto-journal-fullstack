"""Flask application factory.

Wires together config, extensions, JWT hooks, error handlers,
route blueprints, and first-run DB bootstrap (create tables + seed
the default admin user).
"""
import logging
from datetime import datetime
from flask import Flask, app, jsonify, send_from_directory
import os

from config import Config
from .extensions import db, jwt, cors, migrate
from .utils.errors import register_error_handlers


def create_app(config_class: type = Config) -> Flask:
    app = Flask(__name__,static_folder="../build/static",
    template_folder="../build")
    app.config.from_object(config_class)

    # ------------------------------------------------------------------
    # Extensions
    # ------------------------------------------------------------------
    db.init_app(app)
    jwt.init_app(app)
    migrate.init_app(app, db)

    cors.init_app(
        app,
        resources={r"/api/*": {"origins": app.config["CORS_ORIGINS"]}},
        supports_credentials=True,
        expose_headers=["Content-Type", "Authorization"],
    )

    # ------------------------------------------------------------------
    # Logging
    # ------------------------------------------------------------------
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    )

    # ------------------------------------------------------------------
    # JWT hooks (revoked tokens + friendlier error payloads)
    # ------------------------------------------------------------------
    from .models import TokenBlocklist

    @jwt.token_in_blocklist_loader
    def _is_token_revoked(_jwt_header, jwt_payload):
        jti = jwt_payload.get("jti")
        if not jti:
            return False
        return TokenBlocklist.query.filter_by(jti=jti).first() is not None

    @jwt.unauthorized_loader
    def _missing_token(reason):
        return jsonify({"message": "Missing or invalid Authorization header.", "status": 401}), 401

    @jwt.invalid_token_loader
    def _invalid_token(reason):
        return jsonify({"message": "Invalid authentication token.", "status": 401}), 401

    @jwt.expired_token_loader
    def _expired_token(_jwt_header, _jwt_payload):
        return jsonify({"message": "Session has expired. Please log in again.", "status": 401}), 401

    @jwt.revoked_token_loader
    def _revoked_token(_jwt_header, _jwt_payload):
        return jsonify({"message": "This session has been logged out.", "status": 401}), 401

    # ------------------------------------------------------------------
    # Error handlers
    # ------------------------------------------------------------------
    register_error_handlers(app)

    # ------------------------------------------------------------------
    # Blueprints
    # ------------------------------------------------------------------
    from .routes.auth import bp as auth_bp
    from .routes.trades import bp as trades_bp
    from .routes.admin import bp as admin_bp
    from .routes.news import bp as news_bp

    app.register_blueprint(auth_bp)
    app.register_blueprint(trades_bp)
    app.register_blueprint(admin_bp)
    app.register_blueprint(news_bp)

    # ------------------------------------------------------------------
    # Root + health endpoints
    # ------------------------------------------------------------------
    @app.route("/", defaults={"path": ""})
    @app.route("/<path:path>")
    def react_app(path):

    # API aur admin routes ko React handle na kare
        if path.startswith("api"):
            return jsonify({"message": "Not Found"}), 404

        build_dir = app.template_folder

    # Agar static file maangi gayi ho
        if path.startswith("static/"):
            return send_from_directory(
            app.static_folder,
            path.replace("static/", "")
        )

    # Agar koi file exist karti ho
        full_path = os.path.join(build_dir, path)

        if path and os.path.exists(full_path):
            return send_from_directory(build_dir, path)

    # React Router
        return send_from_directory(build_dir, "index.html")

    @app.get("/api/health")
    def health():
        return jsonify({"status": "ok", "time": datetime.utcnow().isoformat() + "Z"})

    # ------------------------------------------------------------------
    # First-run: create tables + seed default admin.
    # We do this inside the app context so `flask run` and `python run.py`
    # both work without a separate migration step.
    # ------------------------------------------------------------------
    with app.app_context():
        try:
            db.create_all()
            _seed_admin(app)
        except Exception as exc:  # pragma: no cover
            app.logger.warning("DB bootstrap skipped: %s", exc)

    return app


def _seed_admin(app: Flask) -> None:
    """Create a default admin account on first boot if none exists."""
    from .models import User

    existing_admin = User.query.filter_by(role="admin").first()
    if existing_admin is not None:
        return

    email = app.config["ADMIN_EMAIL"]
    password = app.config["ADMIN_PASSWORD"]
    name = app.config["ADMIN_NAME"]

    # If a non-admin user already grabbed that email, don't overwrite it.
    if User.query.filter_by(email=email).first() is not None:
        app.logger.info(
            "Admin seed skipped: %s already exists as a non-admin user.", email
        )
        return

    admin = User(name=name, email=email, role="admin", status="active")
    admin.set_password(password)
    db.session.add(admin)
    db.session.commit()
    app.logger.info("Seeded default admin: %s", email)
