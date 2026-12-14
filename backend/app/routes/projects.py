from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required
from sqlalchemy import func
from app.extensions import db
from app.models import (
    CostPrediction,
    DelayPrediction,
    Notification,
    ProgressUpdate,
    Project,
    ProjectExpense,
    ProjectTask,
    Recommendation,
    RiskFactor,
)
from app.utils.validators import validate_project_payload

projects_bp = Blueprint('projects', __name__, url_prefix='/api/projects')


def _serialize_project_summary(project: Project) -> dict:
    base = project.to_dict()

    actual_spend = (
        db.session.query(func.coalesce(func.sum(ProjectExpense.amount), 0))
        .filter(ProjectExpense.project_id == project.id)
        .scalar()
    )
    latest_progress = (
        ProgressUpdate.query.filter_by(project_id=project.id)
        .order_by(ProgressUpdate.update_date.desc(), ProgressUpdate.id.desc())
        .first()
    )
    latest_cost = (
        CostPrediction.query.filter_by(project_id=project.id)
        .order_by(CostPrediction.created_at.desc())
        .first()
    )
    latest_delay = (
        DelayPrediction.query.filter_by(project_id=project.id)
        .order_by(DelayPrediction.created_at.desc())
        .first()
    )
    task_count = ProjectTask.query.filter_by(project_id=project.id).count()
    completed_tasks = ProjectTask.query.filter_by(
        project_id=project.id, status='Completed'
    ).count()

    base['actual_expenditure'] = round(float(actual_spend or 0), 2)
    base['actual_progress'] = round(float(latest_progress.actual_progress), 1) if latest_progress else 0.0
    base['planned_progress'] = round(float(latest_progress.planned_progress), 1) if latest_progress else 0.0
    base['predicted_cost'] = round(float(latest_cost.predicted_cost), 2) if latest_cost else None
    base['delay_risk_level'] = latest_delay.delay_risk_level if latest_delay else None
    base['task_count'] = task_count
    base['completed_task_count'] = completed_tasks
    return base


@projects_bp.post('')
@jwt_required()
def create_project():
    user_id = int(get_jwt_identity())
    data = request.get_json(silent=True) or {}
    cleaned, errors = validate_project_payload(data, partial=False)
    if errors:
        first_msg = next(iter(errors.values()))
        return jsonify({'error': first_msg, 'errors': errors}), 400

    project = Project(user_id=user_id, **cleaned)
    db.session.add(project)
    db.session.flush()

    db.session.add(
        Notification(
            user_id=user_id,
            project_id=project.id,
            title='Project Registered',
            message=f"{project.project_name} ({project.construction_location}) was added to your portfolio.",
            severity='info',
        )
    )
    db.session.commit()

    return (
        jsonify(
            {
                'message': 'Project created successfully.',
                'project': _serialize_project_summary(project),
            }
        ),
        201,
    )


@projects_bp.get('')
@jwt_required()
def list_projects():
    user_id = int(get_jwt_identity())
    search = (request.args.get('search') or '').strip().lower()
    status_filter = (request.args.get('status') or '').strip()

    query = Project.query.filter_by(user_id=user_id)
    if status_filter:
        query = query.filter(Project.status == status_filter)

    projects = query.order_by(Project.created_at.desc()).all()
    if search:
        projects = [
            p
            for p in projects
            if search in p.project_name.lower()
            or search in p.construction_location.lower()
            or search in p.project_type.lower()
        ]

    return jsonify({'projects': [_serialize_project_summary(p) for p in projects]}), 200


@projects_bp.get('/<int:project_id>')
@jwt_required()
def get_project(project_id: int):
    user_id = int(get_jwt_identity())
    project = Project.query.filter_by(id=project_id, user_id=user_id).first()
    if not project:
        return jsonify({'error': 'Project not found.'}), 404

    summary = _serialize_project_summary(project)
    tasks = (
        ProjectTask.query.filter_by(project_id=project.id)
        .order_by(ProjectTask.due_date.asc(), ProjectTask.id.asc())
        .all()
    )
    expenses = (
        ProjectExpense.query.filter_by(project_id=project.id)
        .order_by(ProjectExpense.expense_date.desc(), ProjectExpense.id.desc())
        .all()
    )
    progress_updates = (
        ProgressUpdate.query.filter_by(project_id=project.id)
        .order_by(ProgressUpdate.update_date.asc(), ProgressUpdate.id.asc())
        .all()
    )
    recommendations = (
        Recommendation.query.filter_by(project_id=project.id)
        .order_by(Recommendation.created_at.desc())
        .all()
    )
    risk_factors = (
        RiskFactor.query.filter_by(project_id=project.id)
        .order_by(RiskFactor.id.desc())
        .limit(20)
        .all()
    )

    summary['tasks'] = [
        {
            'id': t.id,
            'title': t.title,
            'assigned_to': t.assigned_to,
            'start_date': t.start_date.isoformat() if t.start_date else None,
            'due_date': t.due_date.isoformat() if t.due_date else None,
            'status': t.status,
            'planned_progress': float(t.planned_progress),
            'actual_progress': float(t.actual_progress),
            'is_critical': t.is_critical,
        }
        for t in tasks
    ]
    summary['expenses'] = [
        {
            'id': ex.id,
            'category': ex.category,
            'description': ex.description,
            'amount': float(ex.amount),
            'expense_date': ex.expense_date.isoformat() if ex.expense_date else None,
        }
        for ex in expenses
    ]
    summary['progress_updates'] = [
        {
            'id': pu.id,
            'update_date': pu.update_date.isoformat() if pu.update_date else None,
            'planned_progress': float(pu.planned_progress),
            'actual_progress': float(pu.actual_progress),
            'notes': pu.notes,
        }
        for pu in progress_updates
    ]
    summary['recommendations'] = [
        {
            'id': rec.id,
            'source_type': rec.source_type,
            'category': rec.category,
            'severity': rec.severity,
            'recommendation_text': rec.recommendation_text,
            'is_resolved': rec.is_resolved,
        }
        for rec in recommendations
    ]
    summary['risk_factors'] = [
        {
            'id': rf.id,
            'prediction_type': rf.prediction_type,
            'feature_name': rf.feature_name,
            'feature_value': rf.feature_value,
            'shap_value': float(rf.shap_value),
            'impact_direction': rf.impact_direction,
        }
        for rf in risk_factors
    ]
    return jsonify({'project': summary}), 200


@projects_bp.put('/<int:project_id>')
@jwt_required()
def update_project(project_id: int):
    user_id = int(get_jwt_identity())
    project = Project.query.filter_by(id=project_id, user_id=user_id).first()
    if not project:
        return jsonify({'error': 'Project not found.'}), 404

    data = request.get_json(silent=True) or {}
    cleaned, errors = validate_project_payload(data, partial=True)
    if not errors:
        effective_start = cleaned.get('start_date', project.start_date)
        effective_end = cleaned.get('expected_completion_date', project.expected_completion_date)
        if effective_end <= effective_start:
            errors['expected_completion_date'] = (
                'Type correctly: Expected completion date must be after the start date.'
            )

    if errors:
        first_msg = next(iter(errors.values()))
        return jsonify({'error': first_msg, 'errors': errors}), 400

    for key, val in cleaned.items():
        setattr(project, key, val)

    db.session.commit()
    return (
        jsonify(
            {
                'message': 'Project updated successfully.',
                'project': _serialize_project_summary(project),
            }
        ),
        200,
    )


@projects_bp.delete('/<int:project_id>')
@jwt_required()
def delete_project(project_id: int):
    user_id = int(get_jwt_identity())
    project = Project.query.filter_by(id=project_id, user_id=user_id).first()
    if not project:
        return jsonify({'error': 'Project not found.'}), 404

    db.session.delete(project)
    db.session.commit()
    return jsonify({'message': 'Project deleted successfully.'}), 200
