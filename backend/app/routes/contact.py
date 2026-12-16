import os
from dotenv import dotenv_values
from flask import Blueprint, current_app, jsonify, request
from flask_mail import Message
from app.config.settings import BACKEND_DIR, BASE_DIR
from app.extensions import mail
from app.utils.validators import validate_email_value

contact_bp = Blueprint('contact', __name__, url_prefix='/api')

PLACEHOLDER_VALUES = {'', 'your-email@example.com', 'your-app-password', 'admin@example.com'}


def _reload_mail_config_from_env() -> None:
    """Reload SMTP settings from .env on live requests so credential edits take effect immediately."""
    if current_app.config.get('TESTING'):
        return

    env_values = {}
    for env_path in (BASE_DIR / '.env', BACKEND_DIR / '.env'):
        if env_path.exists():
            env_values.update({k: v for k, v in dotenv_values(env_path).items() if v is not None})

    if not env_values:
        return

    server = env_values.get('MAIL_SERVER', current_app.config.get('MAIL_SERVER', '')).strip()
    username = env_values.get('MAIL_USERNAME', current_app.config.get('MAIL_USERNAME', '')).strip()
    password = env_values.get('MAIL_PASSWORD', current_app.config.get('MAIL_PASSWORD', '')).strip()
    if 'gmail' in server.lower() and password not in PLACEHOLDER_VALUES:
        password = password.replace(' ', '')

    updated = {
        'MAIL_SERVER': server,
        'MAIL_PORT': int(env_values.get('MAIL_PORT', current_app.config.get('MAIL_PORT', 587))),
        'MAIL_USE_TLS': str(env_values.get('MAIL_USE_TLS', current_app.config.get('MAIL_USE_TLS', True))).lower() == 'true',
        'MAIL_USE_SSL': str(env_values.get('MAIL_USE_SSL', current_app.config.get('MAIL_USE_SSL', False))).lower() == 'true',
        'MAIL_USERNAME': username,
        'MAIL_PASSWORD': password,
        'MAIL_DEFAULT_SENDER': env_values.get('MAIL_DEFAULT_SENDER', current_app.config.get('MAIL_DEFAULT_SENDER', '')).strip(),
        'CONTACT_RECEIVER_EMAIL': env_values.get('CONTACT_RECEIVER_EMAIL', current_app.config.get('CONTACT_RECEIVER_EMAIL', '')).strip(),
    }

    if any(current_app.config.get(k) != v for k, v in updated.items()):
        current_app.config.update(updated)
        mail.init_app(current_app)


def _smtp_is_configured() -> bool:
    server = (current_app.config.get('MAIL_SERVER') or '').strip()
    user = (current_app.config.get('MAIL_USERNAME') or '').strip()
    password = (current_app.config.get('MAIL_PASSWORD') or '').strip()
    if not server or user in PLACEHOLDER_VALUES or password in PLACEHOLDER_VALUES:
        return False
    return True


@contact_bp.post('/contact')
def submit_contact():
    data = request.get_json(silent=True) or {}

    if (data.get('honeypot') or '').strip():
        return jsonify({'sent': False, 'error': 'Spam protection triggered.'}), 400

    name = (data.get('name') or '').strip()
    email = (data.get('email') or '').strip()
    phone = (data.get('phone') or '').strip()
    subject = (data.get('subject') or '').strip()
    message_text = (data.get('message') or '').strip()

    errors = {}
    if len(name) < 2:
        errors['name'] = 'Type correctly: Enter your full name (at least 2 characters).'
    email_err = validate_email_value(email)
    if email_err:
        errors['email'] = email_err
    if len(subject) < 4:
        errors['subject'] = 'Type correctly: Enter a clear subject (at least 4 characters).'
    if len(message_text) < 15:
        errors['message'] = 'Type correctly: Write at least 15 characters in your message.'

    if errors:
        return jsonify({'sent': False, 'error': next(iter(errors.values())), 'errors': errors}), 400

    _reload_mail_config_from_env()

    if not _smtp_is_configured():
        return (
            jsonify(
                {
                    'sent': False,
                    'error': (
                        'SMTP email credentials (MAIL_SERVER, MAIL_USERNAME, MAIL_PASSWORD) '
                        'are not configured in .env yet. Configure real credentials to send email, '
                        'or dispatch via WhatsApp.'
                    ),
                }
            ),
            503,
        )

    mail_user = (current_app.config.get('MAIL_USERNAME') or '').strip()
    raw_receiver = (current_app.config.get('CONTACT_RECEIVER_EMAIL') or '').strip()
    receiver = mail_user if raw_receiver in PLACEHOLDER_VALUES else raw_receiver
    raw_sender = (current_app.config.get('MAIL_DEFAULT_SENDER') or '').strip()
    sender = mail_user if raw_sender in PLACEHOLDER_VALUES else raw_sender

    try:
        admin_msg = Message(
            subject=f'[Vivega Builders Enquiry] {subject}',
            sender=sender,
            recipients=[receiver],
            reply_to=email,
            body=(
                f'Name: {name}\n'
                f'Email: {email}\n'
                f'Phone / WhatsApp: {phone or "Not provided"}\n'
                f'Subject: {subject}\n\n'
                f'Message:\n{message_text}\n'
            ),
        )
        mail.send(admin_msg)

        if os.getenv('SEND_CONTACT_CONFIRMATION', 'True').lower() == 'true':
            visitor_msg = Message(
                subject='Vivega Builders — We Received Your Construction Enquiry',
                sender=sender,
                recipients=[email],
                body=(
                    f'Hello {name},\n\n'
                    'Thank you for contacting Vivega Builders. We received your project enquiry:\n'
                    f'Subject: {subject}\n\n'
                    'Best regards,\nVivega Builders Team'
                ),
            )
            mail.send(visitor_msg)

        return (
            jsonify(
                {
                    'sent': True,
                    'message': 'Your enquiry email was sent successfully via configured SMTP.',
                }
            ),
            200,
        )
    except Exception as exc:
        return (
            jsonify(
                {
                    'sent': False,
                    'error': f'Failed to deliver email via SMTP: {exc}',
                }
            ),
            502,
        )
