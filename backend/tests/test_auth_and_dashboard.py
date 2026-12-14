import pytest
from app import create_app
from app.config.settings import TestingConfig
from app.extensions import db


@pytest.fixture()
def client():
    app = create_app(TestingConfig)
    with app.app_context():
        db.create_all()
        yield app.test_client()
        db.session.remove()
        db.drop_all()


def test_health_endpoint(client):
    res = client.get('/api/health')
    assert res.status_code == 200
    payload = res.get_json()
    assert payload['status'] == 'ok'
    assert payload['database_connected'] is True


def test_register_login_profile_dashboard_and_logout(client):
    reg_payload = {
        'full_name': 'Parvin Kumar',
        'email': 'parvin@gmail.com',
        'phone': '+91 98765 43210',
        'password': 'Hp@2005123',
    }
    res = client.post('/api/register', json=reg_payload)
    assert res.status_code == 201
    reg_data = res.get_json()
    assert reg_data['user']['email'] == 'parvin@gmail.com'
    assert 'password_hash' not in reg_data['user']
    token = reg_data['access_token']
    assert token

    # Duplicate email returns 409
    dup = client.post('/api/register', json=reg_payload)
    assert dup.status_code == 409

    # Wrong password rejected with 401
    bad_login = client.post(
        '/api/login',
        json={'email': 'parvin@gmail.com', 'password': 'WrongPass1'},
    )
    assert bad_login.status_code == 401

    # Valid login returns fresh token
    ok_login = client.post(
        '/api/login',
        json={'email': 'parvin@gmail.com', 'password': 'Hp@2005123'},
    )
    assert ok_login.status_code == 200
    login_token = ok_login.get_json()['access_token']

    # Protected /api/me and /api/dashboard succeed
    headers = {'Authorization': f'Bearer {login_token}'}
    me_res = client.get('/api/me', headers=headers)
    assert me_res.status_code == 200
    assert me_res.get_json()['user']['full_name'] == 'Parvin Kumar'

    dash_res = client.get('/api/dashboard', headers=headers)
    assert dash_res.status_code == 200
    dash_data = dash_res.get_json()
    assert dash_data['stats']['total_projects'] == 0
    assert dash_data['recent_projects'] == []

    # Logout revokes token
    out_res = client.post('/api/logout', headers=headers)
    assert out_res.status_code == 200

    revoked_dash = client.get('/api/dashboard', headers=headers)
    assert revoked_dash.status_code == 401


def test_register_validation_rejects_invalid_inputs(client):
    res = client.post(
        '/api/register',
        json={
            'full_name': '123',
            'email': 'invalid-email',
            'phone': '99',
            'password': 'weak',
        },
    )
    assert res.status_code == 400
    errors = res.get_json()['errors']
    assert 'full_name' in errors
    assert 'email' in errors
    assert 'phone' in errors
    assert 'password' in errors
