import pytest
from app import create_app
from app.config.settings import TestingConfig
from app.extensions import db
from app.models import Material


@pytest.fixture()
def auth_client():
    app = create_app(TestingConfig)
    with app.app_context():
        db.create_all()
        db.session.add_all(
            [
                Material(name='Cement', unit='50 kg Bag', category='Binders'),
                Material(name='Steel', unit='Metric Ton', category='Reinforcement'),
            ]
        )
        db.session.commit()
        client = app.test_client()

        res_a = client.post(
            '/api/register',
            json={
                'full_name': 'Builder User A',
                'email': 'usera@builders.local',
                'phone': '+91 98765 43210',
                'password': 'Builder@2026',
            },
        )
        res_b = client.post(
            '/api/register',
            json={
                'full_name': 'Builder User B',
                'email': 'userb@builders.local',
                'phone': '+91 98765 43211',
                'password': 'Builder@2026',
            },
        )
        headers_a = {'Authorization': f"Bearer {res_a.get_json()['access_token']}"}
        headers_b = {'Authorization': f"Bearer {res_b.get_json()['access_token']}"}

        yield client, headers_a, headers_b
        db.session.remove()
        db.drop_all()


def test_project_crud_tasks_expenses_progress_and_isolation(auth_client):
    client, headers_a, headers_b = auth_client

    # Create project
    create_res = client.post(
        '/api/projects',
        headers=headers_a,
        json={
            'project_name': 'Apex Commercial Complex',
            'project_type': 'Commercial',
            'construction_location': 'Bengaluru',
            'land_area': 12000,
            'built_up_area': 30000,
            'num_floors': 6,
            'start_date': '2026-01-10',
            'expected_completion_date': '2027-03-15',
            'construction_quality': 'Premium',
            'material_requirements': 'OPC 53 Cement, TMT Fe-550 Steel',
            'estimated_labour_count': 65,
            'planned_budget': 500000,
        },
    )
    assert create_res.status_code == 201
    project = create_res.get_json()['project']
    project_id = project['id']

    # Cross-user access denied (404)
    assert client.get(f'/api/projects/{project_id}', headers=headers_b).status_code == 404
    assert client.delete(f'/api/projects/{project_id}', headers=headers_b).status_code == 404

    # Add task & update status
    task_res = client.post(
        f'/api/projects/{project_id}/tasks',
        headers=headers_a,
        json={
            'title': 'Foundation Excavation',
            'assigned_to': 'Civil Crew A',
            'start_date': '2026-01-12',
            'due_date': '2026-02-05',
            'status': 'In Progress',
            'planned_progress': 80,
            'actual_progress': 65,
            'is_critical': True,
        },
    )
    assert task_res.status_code == 201
    task_id = task_res.get_json()['task']['id']

    upd_task = client.put(
        f'/api/projects/{project_id}/tasks/{task_id}',
        headers=headers_a,
        json={'status': 'Completed'},
    )
    assert upd_task.status_code == 200
    assert upd_task.get_json()['task']['actual_progress'] == 100.0

    # Log progress update behind schedule -> triggers recommendation & notification
    prog_res = client.post(
        '/api/progress',
        headers=headers_a,
        json={
            'project_id': project_id,
            'update_date': '2026-02-20',
            'planned_progress': 60,
            'actual_progress': 42,
            'notes': 'Monsoon rain delayed concrete curing.',
        },
    )
    assert prog_res.status_code == 201

    # Log expense exceeding budget -> triggers budget variance alert
    exp_res = client.post(
        f'/api/projects/{project_id}/expenses',
        headers=headers_a,
        json={
            'category': 'Materials',
            'description': 'Bulk TMT Steel & Cement procurement',
            'amount': 540000,
            'expense_date': '2026-02-22',
        },
    )
    assert exp_res.status_code == 201

    # Dashboard aggregates live DB values
    dash = client.get('/api/dashboard', headers=headers_a).get_json()
    assert dash['stats']['total_projects'] == 1
    assert dash['stats']['planned_budget'] == 500000.0
    assert dash['stats']['actual_expenditure'] == 540000.0
    assert len(dash['notifications']) >= 2

    # Progress endpoint returns breakdown & rule recommendations
    prog_detail = client.get(f'/api/projects/{project_id}/progress', headers=headers_a).get_json()
    assert len(prog_detail['recommendations']) >= 2
    assert prog_detail['summary']['total_expenditure'] == 540000.0

    # Update & delete project
    put_res = client.put(
        f'/api/projects/{project_id}',
        headers=headers_a,
        json={'status': 'In Progress'},
    )
    assert put_res.status_code == 200
    assert put_res.get_json()['project']['status'] == 'In Progress'

    del_res = client.delete(f'/api/projects/{project_id}', headers=headers_a)
    assert del_res.status_code == 200
    assert client.get('/api/projects', headers=headers_a).get_json()['projects'] == []


def test_materials_and_price_forecast_separation(auth_client):
    client, headers_a, _ = auth_client

    mats = client.get('/api/materials', headers=headers_a).get_json()['materials']
    assert len(mats) == 2
    assert mats[0]['current_price'] is None
    assert mats[0]['has_observed_prices'] is False
    cement_id = mats[0]['id']

    # Add custom material
    new_mat = client.post(
        '/api/materials',
        headers=headers_a,
        json={'name': 'Ready-Mix Concrete', 'unit': 'Cubic Meter', 'category': 'Concrete'},
    )
    assert new_mat.status_code == 201

    # Record two historical observed prices for Cement
    p1 = client.post(
        '/api/material-prices',
        headers=headers_a,
        json={
            'material_id': cement_id,
            'unit_price': 380,
            'supplier': 'UltraBuild Supply',
            'recorded_date': '2026-01-01',
        },
    )
    assert p1.status_code == 201

    p2 = client.post(
        '/api/material-prices',
        headers=headers_a,
        json={
            'material_id': cement_id,
            'unit_price': 418,
            'supplier': 'UltraBuild Supply',
            'recorded_date': '2026-02-01',
        },
    )
    assert p2.status_code == 201

    # Material summary calculates +10.0% price change
    mats_after = client.get('/api/materials', headers=headers_a).get_json()['materials']
    cement = next(m for m in mats_after if m['id'] == cement_id)
    assert cement['current_price'] == 418.0
    assert cement['price_change_pct'] == 10.0

    # Price series separates observed_prices from forecast_prices
    prices_res = client.get(
        f'/api/material-prices?material_id={cement_id}', headers=headers_a
    ).get_json()
    assert len(prices_res['observed_prices']) == 2
    assert all(p['is_forecast'] is False for p in prices_res['observed_prices'])
    assert len(prices_res['forecast_prices']) == 3
    assert all(p['is_forecast'] is True for p in prices_res['forecast_prices'])
