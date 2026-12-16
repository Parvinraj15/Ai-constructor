from datetime import datetime, timedelta, timezone
import hashlib
import secrets
from flask import Blueprint, current_app, jsonify, request
from flask_jwt_extended import (
    create_access_token,
    get_jwt,
    get_jwt_identity,
    jwt_required,
)
from flask_mail import Message
from app.extensions import db, mail
from app.models import PasswordResetToken, TokenBlocklist, User
from app.utils.validators import (
    validate_email_value,
    validate_login_payload,
    validate_registration_payload,
)

auth_bp = Blueprint('auth', __name__, url_prefix='/api')


@auth_bp.post('/register')
def register():
    data = request.get_json(silent=True) or {}
    errors = validate_registration_payload(data)
    if errors:
        first_msg = next(iter(errors.values()))
        return jsonify({'error': first_msg, 'errors': errors}), 400

    email = data['email'].strip().lower()
    existing = User.query.filter_by(email=email).first()
    if existing:
        return (
            jsonify(
                {
                    'error': 'An account with this email already exists. Please sign in instead.',
                    'errors': {'email': 'This email is already registered.'},
                }
            ),
            409,
        )

    user = User(
        full_name=data['full_name'].strip(),
        email=email,
        phone=data['phone'].strip(),
        role='user',
    )
    user.set_password(data['password'])

    db.session.add(user)
    db.session.commit()

    access_token = create_access_token(identity=str(user.id))
    return (
        jsonify(
            {
                'message': 'Account created successfully.',
                'access_token': access_token,
                'user': user.to_dict(),
            }
        ),
        201,
    )


@auth_bp.post('/login')
def login():
    data = request.get_json(silent=True) or {}
    errors = validate_login_payload(data)
    if errors:
        first_msg = next(iter(errors.values()))
        return jsonify({'error': first_msg, 'errors': errors}), 400

    email = data['email'].strip().lower()
    user = User.query.filter_by(email=email).first()
    if not user or not user.check_password(data['password']):
        return jsonify({'error': 'Invalid email or password.'}), 401

    access_token = create_access_token(identity=str(user.id))
    return (
        jsonify(
            {
                'message': 'Signed in successfully.',
                'access_token': access_token,
                'user': user.to_dict(),
            }
        ),
        200,
    )


@auth_bp.post('/logout')
@jwt_required()
def logout():
    jwt_payload = get_jwt()
    jti = jwt_payload.get('jti')
    identity = get_jwt_identity()
    user_id = int(identity) if identity is not None else None

    if jti and not TokenBlocklist.query.filter_by(jti=jti).first():
        db.session.add(TokenBlocklist(jti=jti, user_id=user_id))
        db.session.commit()

    return jsonify({'message': 'Logged out successfully.'}), 200


@auth_bp.get('/me')
@jwt_required()
def get_profile():
    user_id = int(get_jwt_identity())
    user = db.session.get(User, user_id)
    if not user:
        return jsonify({'error': 'Authenticated user record was not found.'}), 404
    return jsonify({'user': user.to_dict()}), 200


@auth_bp.post('/forgot-password')
def forgot_password():
    data = request.get_json(silent=True) or {}
    email = (data.get('email') or '').strip().lower()
    email_err = validate_email_value(email)
    if email_err:
        return jsonify({'error': email_err, 'errors': {'email': email_err}}), 400

    mail_server = current_app.config.get('MAIL_SERVER')
    mail_user = current_app.config.get('MAIL_USERNAME')
    mail_pass = current_app.config.get('MAIL_PASSWORD')
    if not (mail_server and mail_user and mail_pass):
        return (
            jsonify(
                {
                    'error': (
                        'Password reset emails require SMTP credentials '
                        '(MAIL_SERVER, MAIL_USERNAME, MAIL_PASSWORD) configured in .env.'
                    )
                }
            ),
            503,
        )

    user = User.query.filter_by(email=email).first()
    if user:
        raw_token = secrets.token_urlsafe(32)
        token_hash = hashlib.sha256(raw_token.encode('utf-8')).hexdigest()
        expires_at = datetime.now(timezone.utc) + timedelta(minutes=30)

        db.session.add(
            PasswordResetToken(
                user_id=user.id,
                token_hash=token_hash,
                expires_at=expires_at,
            )
        )
        db.session.commit()

        reset_url = f"{current_app.config['FRONTEND_URL'].rstrip('/')}/reset-password?token={raw_token}"
        msg = Message(
            subject='Vivega Builders — Password Reset Request',
            recipients=[user.email],
            body=(
                f"Hello {user.full_name},\n\n"
                f"Use the following link within 30 minutes to reset your password:\n{reset_url}\n\n"
                "If you did not request this, you can safely ignore this email."
            ),
        )
        mail.send(msg)

    return (
        jsonify(
            {
                'message': 'If that email address is registered, password reset instructions have been sent.'
            }
        ),
        200,
    )
