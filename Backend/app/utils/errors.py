"""Consistent JSON error responses.

The frontend reads `err.response?.data?.message` (see AuthContext.js),
so every error we send must carry a `message` field. We register
handlers for the common HTTP errors + a catch-all so an unexpected
Python exception never leaks a stack trace to the client.
"""
from flask import jsonify
from werkzeug.exceptions import HTTPException


def _error_response(message: str, status: int, **extra):
    payload = {"message": message, "status": status}
    payload.update(extra)
    response = jsonify(payload)
    response.status_code = status
    return response


def register_error_handlers(app):
    @app.errorhandler(400)
    def _bad_request(err):
        return _error_response(getattr(err, "description", "Bad request"), 400)

    @app.errorhandler(401)
    def _unauthorized(err):
        return _error_response(getattr(err, "description", "Unauthorized"), 401)

    @app.errorhandler(403)
    def _forbidden(err):
        return _error_response(getattr(err, "description", "Forbidden"), 403)

    @app.errorhandler(404)
    def _not_found(err):
        return _error_response(getattr(err, "description", "Not found"), 404)

    @app.errorhandler(405)
    def _method_not_allowed(err):
        return _error_response(getattr(err, "description", "Method not allowed"), 405)

    @app.errorhandler(409)
    def _conflict(err):
        return _error_response(getattr(err, "description", "Conflict"), 409)

    @app.errorhandler(422)
    def _unprocessable(err):
        return _error_response(getattr(err, "description", "Unprocessable entity"), 422)

    @app.errorhandler(HTTPException)
    def _http_exc(err):
        return _error_response(err.description or err.name, err.code or 500)

    @app.errorhandler(Exception)
    def _uncaught(err):
        app.logger.exception("Unhandled server error: %s", err)
        return _error_response("Internal server error", 500)
