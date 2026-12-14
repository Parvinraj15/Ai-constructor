from flask import Flask, jsonify
from sqlalchemy.exc import OperationalError
from app.config.settings import BaseConfig
from app.extensions import cors, db, jwt, mail
from app.models import TokenBlocklist
from app.routes.auth import auth_bp
from app.routes.contact import contact_bp
from app.routes.dashboard import dashboard_bp
from app.routes.health import health_bp
from app.routes.materials import materials_bp
from app.routes.predictions import predictions_bp
from app.routes.progress import progress_bp
from app.routes.projects import projects_bp
from app.routes.reports import reports_bp


def create_app(config_object=BaseConfig) -> Flask:
    app = Flask(__name__)
    app.config.from_object(config_object)

    db.init_app(app)
    jwt.init_app(app)
    mail.init_app(app)
    cors.init_app(
        app,
        resources={
            r'/api/*': {
                'origins': [
                    app.config['FRONTEND_URL'],
                    'https://sb-builders-ai.vercel.app',
                    'http://localhost:5173',
                    'http://127.0.0.1:5173',
                ]
            }
        },
        supports_credentials=True,
    )

    @jwt.token_in_blocklist_loader
    def check_if_token_revoked(_jwt_header, jwt_payload) -> bool:
        jti = jwt_payload.get('jti')
        if not jti:
            return True
        return TokenBlocklist.query.filter_by(jti=jti).first() is not None

    @jwt.revoked_token_loader
    def revoked_token_response(_jwt_header, _jwt_payload):
        return jsonify({'error': 'Session token has been revoked. Please sign in again.'}), 401

    @jwt.unauthorized_loader
    def missing_token_response(reason):
        return jsonify({'error': f'Authentication required: {reason}'}), 401

    @jwt.invalid_token_loader
    def invalid_token_response(reason):
        return jsonify({'error': f'Invalid authentication token: {reason}'}), 401

    @jwt.expired_token_loader
    def expired_token_response(_jwt_header, _jwt_payload):
        return jsonify({'error': 'Your session has expired. Please sign in again.'}), 401

    app.register_blueprint(health_bp)
    app.register_blueprint(auth_bp)
    app.register_blueprint(dashboard_bp)
    app.register_blueprint(projects_bp)
    app.register_blueprint(progress_bp)
    app.register_blueprint(materials_bp)
    app.register_blueprint(predictions_bp)
    app.register_blueprint(contact_bp)
    app.register_blueprint(reports_bp)

    @app.errorhandler(OperationalError)
    def database_error(_err):
        db.session.rollback()
        return (
            jsonify(
                {
                    'error': (
                        'Database connection failed. Verify MySQL is running, '
                        'MYSQL_PASSWORD is set in .env, and database/schema.sql has been initialized.'
                    )
                }
            ),
            503,
        )

    @app.errorhandler(404)
    def not_found(_err):
        return jsonify({'error': 'Requested API resource was not found.'}), 404

    @app.errorhandler(500)
    def internal_error(_err):
        db.session.rollback()
        return jsonify({'error': 'Internal server error.'}), 500

    return app
