from flask import Blueprint, jsonify
from sqlalchemy import text
from app.extensions import db

health_bp = Blueprint('health', __name__, url_prefix='/api')


@health_bp.get('/health')
def health_check():
    try:
        db.session.execute(text('SELECT 1'))
        db_ok = True
        db_error = None
    except Exception as exc:
        db_ok = False
        db_error = str(exc)

    status_code = 200 if db_ok else 503
    return (
        jsonify(
            {
                'status': 'ok' if db_ok else 'degraded',
                'database_connected': db_ok,
                'database_error': db_error,
            }
        ),
        status_code,
    )
