from flask import Blueprint, current_app, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required
from app.extensions import db
from app.ml.predictor import (
    ModelNotTrainedError,
    get_model_metrics,
    predict_construction_cost,
    predict_delay_risk,
)
from app.models import (
    CostPrediction,
    DelayPrediction,
    Notification,
    Project,
    Recommendation,
    RiskFactor,
)
from app.services.recommendations import (
    generate_cost_recommendations,
    generate_delay_recommendations,
)

predictions_bp = Blueprint('predictions', __name__, url_prefix='/api')


def _require_non_negative_float(data: dict, key: str, label: str, errors: dict, minimum: float = 0.0):
    try:
        val = float(data.get(key))
        if val < minimum:
            raise ValueError()
        return val
    except (TypeError, ValueError):
        errors[key] = f'Type correctly: {label} must be a number >= {minimum}.'
        return None


@predictions_bp.get('/ml/metrics')
def ml_metrics():
    model_dir = current_app.config.get('COST_MODEL_DIR')
    return jsonify(get_model_metrics(model_dir)), 200


@predictions_bp.post('/cost/predict')
@jwt_required()
def predict_cost():
    user_id = int(get_jwt_identity())
    data = request.get_json(silent=True) or {}
    errors: dict[str, str] = {}

    project_type = (data.get('project_type') or '').strip()
    location = (data.get('location') or '').strip()
    if len(project_type) < 2:
        errors['project_type'] = 'Type correctly: Select a project type.'
    if len(location) < 2:
        errors['location'] = 'Type correctly: Select or enter a location.'

    built_up_area = _require_non_negative_float(data, 'built_up_area', 'Built-up Area', errors, 1.0)
    num_floors = _require_non_negative_float(data, 'num_floors', 'Number of Floors', errors, 1.0)
    cement_qty = _require_non_negative_float(data, 'cement_qty', 'Cement Quantity', errors, 0.0)
    steel_qty = _require_non_negative_float(data, 'steel_qty', 'Steel Quantity', errors, 0.0)
    sand_qty = _require_non_negative_float(data, 'sand_qty', 'Sand Quantity', errors, 0.0)
    brick_qty = _require_non_negative_float(data, 'brick_qty', 'Brick Quantity', errors, 0.0)
    labour_count = _require_non_negative_float(data, 'labour_count', 'Labour Count', errors, 1.0)
    labour_cost = _require_non_negative_float(data, 'labour_cost', 'Labour Cost', errors, 0.0)
    material_cost = _require_non_negative_float(data, 'material_cost', 'Material Cost', errors, 0.0)
    equipment_cost = _require_non_negative_float(data, 'equipment_cost', 'Equipment Cost', errors, 0.0)
    other_expenses = _require_non_negative_float(data, 'other_expenses', 'Other Expenses', errors, 0.0)

    planned_budget = None
    if data.get('planned_budget') not in (None, ''):
        planned_budget = _require_non_negative_float(data, 'planned_budget', 'Planned Budget', errors, 1.0)

    if errors:
        return jsonify({'error': next(iter(errors.values())), 'errors': errors}), 400

    inputs = {
        'project_type': project_type,
        'location': location,
        'built_up_area': built_up_area,
        'num_floors': int(num_floors),
        'cement_qty': cement_qty,
        'steel_qty': steel_qty,
        'sand_qty': sand_qty,
        'brick_qty': brick_qty,
        'labour_count': int(labour_count),
        'labour_cost': labour_cost,
        'material_cost': material_cost,
        'equipment_cost': equipment_cost,
        'other_expenses': other_expenses,
    }

    try:
        result = predict_construction_cost(inputs, current_app.config.get('COST_MODEL_DIR'))
    except ModelNotTrainedError as exc:
        return jsonify({'error': str(exc)}), 503

    predicted_cost = result['predicted_total_cost']
    budget_diff = None
    overrun_risk = 'Low'
    if planned_budget:
        budget_diff = round(predicted_cost - planned_budget, 2)
        overrun_pct = (budget_diff / planned_budget) * 100.0
        overrun_risk = 'High' if overrun_pct > 12.0 else 'Medium' if overrun_pct > 3.0 else 'Low'

    recs = generate_cost_recommendations(
        predicted_cost=predicted_cost,
        planned_budget=planned_budget,
        material_cost=material_cost,
        labour_cost=labour_cost,
        equipment_cost=equipment_cost,
        num_floors=int(num_floors),
    )

    project_id = data.get('project_id')
    if project_id:
        project = Project.query.filter_by(id=int(project_id), user_id=user_id).first()
        if project:
            effective_budget = planned_budget or float(project.planned_budget)
            budget_diff = round(predicted_cost - effective_budget, 2)
            overrun_pct = (budget_diff / effective_budget) * 100.0 if effective_budget else 0.0
            overrun_risk = 'High' if overrun_pct > 12.0 else 'Medium' if overrun_pct > 3.0 else 'Low'

            pred_row = CostPrediction(
                project_id=project.id,
                model_name=result['primary_model'],
                planned_budget=effective_budget,
                predicted_cost=predicted_cost,
                budget_difference=budget_diff,
                overrun_risk=overrun_risk,
                input_snapshot_json=inputs,
                created_by=user_id,
            )
            db.session.add(pred_row)
            db.session.flush()

            for item in result['shap_contributions'][:8]:
                db.session.add(
                    RiskFactor(
                        project_id=project.id,
                        prediction_type='cost',
                        prediction_id=pred_row.id,
                        feature_name=item['feature_label'],
                        feature_value=item['feature_value'],
                        shap_value=item['shap_value'],
                        impact_direction=item['impact_direction'],
                    )
                )
            for rec in recs:
                db.session.add(
                    Recommendation(
                        project_id=project.id,
                        source_type=rec['source_type'],
                        category=rec['category'],
                        severity=rec['severity'],
                        recommendation_text=rec['text'],
                    )
                )
            db.session.commit()

    return (
        jsonify(
            {
                **result,
                'planned_budget': planned_budget,
                'budget_difference': budget_diff,
                'cost_overrun_risk': overrun_risk,
                'recommendations': recs,
            }
        ),
        200,
    )


@predictions_bp.post('/delay/predict')
@jwt_required()
def predict_delay():
    user_id = int(get_jwt_identity())
    data = request.get_json(silent=True) or {}
    errors: dict[str, str] = {}

    required_cats = [
        ('project_type', 'Project Type'),
        ('weather_conditions', 'Weather Conditions'),
        ('material_availability', 'Material Availability'),
        ('labour_availability', 'Labour Availability'),
        ('current_status', 'Current Project Status'),
        ('previous_delay_info', 'Previous Delay Information'),
    ]
    for key, label in required_cats:
        if not (data.get(key) or '').strip():
            errors[key] = f'Type correctly: Select {label}.'

    project_size = _require_non_negative_float(data, 'project_size', 'Project Size', errors, 1.0)
    project_duration = _require_non_negative_float(data, 'project_duration', 'Project Duration', errors, 1.0)
    num_workers = _require_non_negative_float(data, 'num_workers', 'Number of Workers', errors, 1.0)
    completed_pct = _require_non_negative_float(data, 'completed_work_pct', 'Completed Work %', errors, 0.0)
    planned_pct = _require_non_negative_float(data, 'planned_progress_pct', 'Planned Progress %', errors, 0.0)

    if completed_pct is not None and completed_pct > 100.0:
        errors['completed_work_pct'] = 'Type correctly: Completed Work % must be <= 100.'
    if planned_pct is not None and planned_pct > 100.0:
        errors['planned_progress_pct'] = 'Type correctly: Planned Progress % must be <= 100.'

    if errors:
        return jsonify({'error': next(iter(errors.values())), 'errors': errors}), 400

    inputs = {
        'project_type': data['project_type'].strip(),
        'project_size': project_size,
        'project_duration': int(project_duration),
        'num_workers': int(num_workers),
        'weather_conditions': data['weather_conditions'].strip(),
        'material_availability': data['material_availability'].strip(),
        'labour_availability': data['labour_availability'].strip(),
        'completed_work_pct': completed_pct,
        'planned_progress_pct': planned_pct,
        'current_status': data['current_status'].strip(),
        'previous_delay_info': data['previous_delay_info'].strip(),
    }

    try:
        result = predict_delay_risk(inputs, current_app.config.get('DELAY_MODEL_DIR'))
    except ModelNotTrainedError as exc:
        return jsonify({'error': str(exc)}), 503

    recs = generate_delay_recommendations(inputs, result['delay_risk_level'])

    project_id = data.get('project_id')
    if project_id:
        project = Project.query.filter_by(id=int(project_id), user_id=user_id).first()
        if project:
            pred_row = DelayPrediction(
                project_id=project.id,
                model_name=result['primary_model'],
                delay_risk_level=result['delay_risk_level'],
                delay_probability=result['delay_probability'],
                estimated_delay_days=result['estimated_additional_delay_days'],
                input_snapshot_json=inputs,
                created_by=user_id,
            )
            db.session.add(pred_row)
            db.session.flush()

            for item in result['shap_contributions'][:8]:
                db.session.add(
                    RiskFactor(
                        project_id=project.id,
                        prediction_type='delay',
                        prediction_id=pred_row.id,
                        feature_name=item['feature_label'],
                        feature_value=item['feature_value'],
                        shap_value=item['shap_value'],
                        impact_direction=item['impact_direction'],
                    )
                )
            for rec in recs:
                db.session.add(
                    Recommendation(
                        project_id=project.id,
                        source_type=rec['source_type'],
                        category=rec['category'],
                        severity=rec['severity'],
                        recommendation_text=rec['text'],
                    )
                )
            if result['delay_risk_level'] == 'High':
                db.session.add(
                    Notification(
                        user_id=user_id,
                        project_id=project.id,
                        title='High Delay Risk Predicted',
                        message=(
                            f"{project.project_name} classified as High delay risk "
                            f"(prob {round(result['delay_probability'] * 100, 1)}%)."
                        ),
                        severity='danger',
                    )
                )
            db.session.commit()

    return jsonify({**result, 'recommendations': recs}), 200
