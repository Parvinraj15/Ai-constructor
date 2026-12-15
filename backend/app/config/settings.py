import os
from datetime import timedelta
from pathlib import Path
from urllib.parse import quote_plus
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parents[3]
BACKEND_DIR = Path(__file__).resolve().parents[2]

# Load root .env first, then backend/.env if present
load_dotenv(BASE_DIR / '.env')
load_dotenv(BACKEND_DIR / '.env', override=True)


def build_mysql_uri() -> str:
    explicit_uri = os.getenv('SQLALCHEMY_DATABASE_URI')
    if explicit_uri:
        return explicit_uri

    user = os.getenv('MYSQL_USER', 'root')
    password = os.getenv('MYSQL_PASSWORD', '')
    host = os.getenv('MYSQL_HOST', 'localhost')
    raw_port = (os.getenv('MYSQL_PORT') or '3306').strip()
    port = raw_port if raw_port.isdigit() else '3306'
    database = os.getenv('MYSQL_DB', 'construction_ai_db')

    auth = f"{quote_plus(user)}:{quote_plus(password)}" if password else quote_plus(user)
    return f"mysql+pymysql://{auth}@{host}:{port}/{database}?charset=utf8mb4"


def _resolve_project_path(env_var: str, default_rel: str) -> str:
    raw = os.getenv(env_var, default_rel)
    p = Path(raw)
    return str(p if p.is_absolute() else (BASE_DIR / p))


class BaseConfig:
    SECRET_KEY = os.getenv('SECRET_KEY', 'dev-secret-change-me')
    JWT_SECRET_KEY = os.getenv('JWT_SECRET_KEY', 'dev-jwt-secret-change-me')
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(
        seconds=int(os.getenv('JWT_ACCESS_TOKEN_EXPIRES', '3600'))
    )
    SQLALCHEMY_DATABASE_URI = build_mysql_uri()
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ENGINE_OPTIONS = {
        'pool_pre_ping': True,
        'pool_recycle': 280,
    }
    FRONTEND_URL = os.getenv('FRONTEND_URL', 'http://localhost:5173')

    # Flask-Mail SMTP configuration
    MAIL_SERVER = os.getenv('MAIL_SERVER', '')
    MAIL_PORT = int(os.getenv('MAIL_PORT', '587'))
    MAIL_USE_TLS = os.getenv('MAIL_USE_TLS', 'True').lower() == 'true'
    MAIL_USE_SSL = os.getenv('MAIL_USE_SSL', 'False').lower() == 'true'
    MAIL_USERNAME = os.getenv('MAIL_USERNAME', '')
    MAIL_PASSWORD = os.getenv('MAIL_PASSWORD', '')
    MAIL_DEFAULT_SENDER = os.getenv('MAIL_DEFAULT_SENDER', '')
    CONTACT_RECEIVER_EMAIL = os.getenv('CONTACT_RECEIVER_EMAIL', '')

    COST_MODEL_DIR = _resolve_project_path('COST_MODEL_DIR', 'backend/trained_models')
    DELAY_MODEL_DIR = _resolve_project_path('DELAY_MODEL_DIR', 'backend/trained_models')


class TestingConfig(BaseConfig):
    TESTING = True
    SQLALCHEMY_DATABASE_URI = os.getenv('TEST_DATABASE_URI', 'sqlite:///:memory:')
    SQLALCHEMY_ENGINE_OPTIONS = {}
