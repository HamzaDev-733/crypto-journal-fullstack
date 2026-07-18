"""Development entrypoint.

Run with:
    python run.py
Or:
    flask --app run.py run --debug
"""
import os
from app import create_app
import pymysql
from config import Config

app = create_app()

if __name__ == "__main__":
    port = int(os.getenv("PORT", "5000"))
    debug = os.getenv("FLASK_ENV", "development") != "production"
    # Host 0.0.0.0 so the React dev server can reach us from another
    # network interface (e.g. inside Docker or a LAN).
    app.run(host="0.0.0.0", port=port, debug=debug)
