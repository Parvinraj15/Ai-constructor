import pytest
from app import create_app
from app.config.settings import TestingConfig
from app.extensions import db


@pytest.fixture()
def ml_client():
    app = create_app(TestingConfig)
    with app.app_context():
        db.create_all()
        client = app.test_client()

        reg = client.post(
            '/api/register',
            json={
                'full_name': 'ML Test Engineer',
                'email': 'ml@builders.local',
                'phone': '+91 98765 43210',
                'password': 'Builder@2026',
            },
        )
        headers = {'Authorization': f"Bearer {reg.get_json()['access_token']}"}
        yield client, headers
        db.session.remove()
        db.drop_all()


def test_ml_metrics_endpoint(ml_client):
    client, _ = ml_client
    res = client.get('/api/ml/metrics')
    assert res.status_code == 200
    data = res.get_json()
    assert data['models_trained'] is True
    assert 'XGBoost Regressor' in data['cost_evaluation']['metrics']
    assert 'XGBoost Classifier' in data['delay_evaluation']['metrics']


def test_cost_prediction_and_shap_persistence(ml_client):
    client, headers = ml_client

    proj = client.post(
        '/api/projects',
        headers=headers,
        json={
            'project_name': 'ML Cost Test Build',
            'project_type': 'Commercial',
            'construction_location': 'Metro Tier-1',
            'land_area': 8000,
            'built_up_area': 20000,
            'num_floors': 6,
            'start_date': '2026-04-01',
            'expected_completion_date': '2027-06-01',
            'construction_quality': 'Premium',
            'estimated_labour_count': 45,
            'planned_budget': 25000000,
        },
    ).get_json()['project']

    res = client.post(
        '/api/cost/predict',
        headers=headers,
        json={
            'project_id': proj['id'],
            'project_type': 'Commercial',
            'location': 'Metro Tier-1',
            'built_up_area': 20000,
            'num_floors': 6,
            'cement_qty': 8200,
            'steel_qty': 92,
            'sand_qty': 1100,
            'brick_qty': 210000,
            'labour_count': 45,
            'labour_cost': 11000000,
            'material_cost': 22000000,
            'equipment_cost': 4500000,
            'other_expenses': 3200000,
            'planned_budget': 25000000,
        },
    )
    assert res.status_code == 200
    data = res.get_json()
    assert data['predicted_total_cost'] > 0
    assert set(data['model_predictions'].keys()) == {
        'Linear Regression',
        'Random Forest Regressor',
        'XGBoost Regressor',
    }
    assert len(data['shap_contributions']) >= 5
    assert len(data['recommendations']) >= 1
    assert data['cost_overrun_risk'] in {'Low', 'Medium', 'High'}

    detail = client.get(f"/api/projects/{proj['id']}", headers=headers).get_json()['project']
    assert detail['predicted_cost'] == data['predicted_total_cost']
    assert len(detail['risk_factors']) >= 5


def test_delay_prediction_shap_and_recommendations(ml_client):
    client, headers = ml_client

    res = client.post(
        '/api/delay/predict',
        headers=headers,
        json={
            'project_type': 'Commercial',
            'project_size': 32000,
            'project_duration': 420,
            'num_workers': 35,
            'weather_conditions': 'Adverse',
            'material_availability': 'Low',
            'labour_availability': 'Low',
            'completed_work_pct': 25,
            'planned_progress_pct': 52,
            'current_status': 'Delayed',
            'previous_delay_info': 'Major (15+ days)',
        },
    )
    assert res.status_code == 200
    data = res.get_json()
    assert data['delay_risk_level'] in {'Low', 'Medium', 'High'}
    assert 0.0 <= data['delay_probability'] <= 1.0
    assert data['estimated_additional_delay_days'] is not None
    assert len(data['shap_contributions']) >= 5
    categories = {r['category'] for r in data['recommendations']}
    assert 'Supply Chain' in categories
    assert 'Workforce Reallocation' in categories
    assert 'Weather Mitigation' in categories
