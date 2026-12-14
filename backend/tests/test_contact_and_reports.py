import pytest
from app import create_app
from app.config.settings import TestingConfig
from app.extensions import db, mail


@pytest.fixture()
def app_client():
    app = create_app(TestingConfig)
    with app.app_context():
        db.create_all()
        client = app.test_client()

        reg = client.post(
            '/api/register',
            json={
                'full_name': 'Report Tester',
                'email': 'report@builders.local',
                'phone': '+91 98765 43210',
                'password': 'Builder@2026',
            },
        )
        headers = {'Authorization': f"Bearer {reg.get_json()['access_token']}"}
        yield app, client, headers
        db.session.remove()
        db.drop_all()


def test_contact_validation_honeypot_and_smtp(app_client, monkeypatch):
    app, client, _ = app_client

    # Honeypot spam check
    spam = client.post(
        '/api/contact',
        json={
            'name': 'Spammer',
            'email': 'spam@test.com',
            'subject': 'Hello',
            'message': 'This is a valid length message.',
            'honeypot': 'http://spam.example.com',
        },
    )
    assert spam.status_code == 400
    assert spam.get_json()['sent'] is False

    # Missing SMTP credentials returns 503 honestly (never fake success)
    app.config['MAIL_USERNAME'] = 'your-email@example.com'
    app.config['MAIL_PASSWORD'] = 'your-app-password'
    no_smtp = client.post(
        '/api/contact',
        json={
            'name': 'Arjun Sharma',
            'email': 'arjun@builders.com',
            'subject': 'Commercial Enquiry',
            'message': 'Looking for cost estimate for a 20,000 sq.ft commercial build.',
            'honeypot': '',
        },
    )
    assert no_smtp.status_code == 503
    assert no_smtp.get_json()['sent'] is False

    # Configured SMTP calls mail.send and succeeds
    sent_messages = []
    monkeypatch.setattr(mail, 'send', lambda msg: sent_messages.append(msg))
    app.config['MAIL_SERVER'] = 'smtp.example.com'
    app.config['MAIL_USERNAME'] = 'sender@builders.com'
    app.config['MAIL_PASSWORD'] = 'configured-secret'
    app.config['CONTACT_RECEIVER_EMAIL'] = 'desk@builders.com'

    ok = client.post(
        '/api/contact',
        json={
            'name': 'Arjun Sharma',
            'email': 'arjun@builders.com',
            'subject': 'Commercial Enquiry',
            'message': 'Looking for cost estimate for a 20,000 sq.ft commercial build.',
            'honeypot': '',
        },
    )
    assert ok.status_code == 200
    assert ok.get_json()['sent'] is True
    assert len(sent_messages) == 2


def test_pdf_report_generation(app_client):
    _, client, headers = app_client

    proj = client.post(
        '/api/projects',
        headers=headers,
        json={
            'project_name': 'Report Verification Build',
            'project_type': 'Residential',
            'construction_location': 'Hyderabad',
            'land_area': 5000,
            'built_up_area': 12000,
            'num_floors': 3,
            'start_date': '2026-05-01',
            'expected_completion_date': '2027-05-01',
            'construction_quality': 'Standard',
            'estimated_labour_count': 28,
            'planned_budget': 15000000,
        },
    ).get_json()['project']

    pdf_res = client.get(f"/api/reports/{proj['id']}", headers=headers)
    assert pdf_res.status_code == 200
    assert pdf_res.mimetype == 'application/pdf'
    assert pdf_res.data.startswith(b'%PDF-')
