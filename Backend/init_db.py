"""Standalone DB bootstrap script.

Creates the MySQL database (if missing) and all tables, then seeds the
default admin. Run this once before the first `python run.py`:

    python init_db.py
"""
import sys
import pymysql
from config import Config
from app import create_app
from app.extensions import db


def ensure_database_exists() -> None:
    """CREATE DATABASE IF NOT EXISTS <MYSQL_DB> (utf8mb4)."""
    try:
        conn = pymysql.connect(
            host=Config.MYSQL_HOST,
            port=Config.MYSQL_PORT,
            user=Config.MYSQL_USER,
            password=Config.MYSQL_PASSWORD,
            charset="utf8mb4",
        )
    except pymysql.err.OperationalError as exc:
        print(f"[init_db] Could not connect to MySQL server: {exc}")
        sys.exit(1)

    try:
        with conn.cursor() as cur:
            cur.execute(
                f"CREATE DATABASE IF NOT EXISTS `{Config.MYSQL_DB}` "
                f"CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
            )
        conn.commit()
        print(f"[init_db] Database `{Config.MYSQL_DB}` is ready.")
    finally:
        conn.close()


def main() -> None:
    ensure_database_exists()

    # Now that the DB exists, spin up the Flask app so its factory
    # runs create_all() and seeds the default admin.
    app = create_app()
    with app.app_context():
        db.create_all()
        print("[init_db] Tables created.")
    print("[init_db] Done. You can now run: python run.py")


if __name__ == "__main__":
    main()
