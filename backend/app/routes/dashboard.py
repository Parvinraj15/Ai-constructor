from flask import Blueprint, jsonify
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
)

dashboard_bp = Blueprint('dashboard', __name__, url_prefix='/api')


@dashboard_bp.get('/dashboard')
@jwt_required()
def get_dashboard():
    user_id = int(get_jwt_identity())
    projects = (
        Project.query.filter_by(user_id=user_id)
        .order_by(Project.created_at.desc())
        .all()
    )

    total_projects = len(projects)
    planned_budget = sum(float(p.planned_budget) for p in projects)

    predicted_total = 0.0
    actual_expenditure = 0.0
    progress_values = []
    high_risk_count = 0

    cost_comparison = []
    risk_counts = {'Low': 0, 'Medium': 0, 'High': 0}
    recent_projects = []
    high_risk_alerts = []

    for project in projects:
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
        latest_progress = (
            ProgressUpdate.query.filter_by(project_id=project.id)
            .order_by(ProgressUpdate.update_date.desc(), ProgressUpdate.id.desc())
            .first()
        )
        project_spent = (
            db.session.query(func.coalesce(func.sum(ProjectExpense.amount), 0))
            .filter(ProjectExpense.project_id == project.id)
            .scalar()
        )

        spent_val = float(project_spent or 0)
        predicted_val = float(latest_cost.predicted_cost) if latest_cost else 0.0
        actual_pct = float(latest_progress.actual_progress) if latest_progress else 0.0

        actual_expenditure += spent_val
        predicted_total += predicted_val
        progress_values.append(actual_pct)

        risk_level = latest_delay.delay_risk_level if latest_delay else 'Unassessed'
        if risk_level in risk_counts:
            risk_counts[risk_level] += 1
        if risk_level == 'High':
            high_risk_count += 1
            high_risk_alerts.append(
                {
                    'project_id': project.id,
                    'message': f"{project.project_name} is flagged as High delay risk.",
                }
            )

        if len(cost_comparison) < 6:
            cost_comparison.append(
                {
                    'name': project.project_name[:18],
                    'planned': float(project.planned_budget),
                    'predicted': predicted_val,
                    'actual': spent_val,
                }
            )

        if len(recent_projects) < 6:
            recent_projects.append(
                {
                    'id': project.id,
                    'name': project.project_name,
                    'planned_budget': round(float(project.planned_budget), 2),
                    'progress': round(actual_pct, 1),
                    'delay_risk': risk_level,
                    'status': project.status,
                }
            )

    avg_progress = (
        round(sum(progress_values) / len(progress_values), 1) if progress_values else 0.0
    )

    progress_rows = (
        db.session.query(ProgressUpdate)
        .join(Project, Project.id == ProgressUpdate.project_id)
        .filter(Project.user_id == user_id)
        .order_by(ProgressUpdate.update_date.asc())
        .limit(12)
        .all()
    )
    progress_series = [
        {
            'period': row.update_date.isoformat(),
            'planned': float(row.planned_progress),
            'actual': float(row.actual_progress),
        }
        for row in progress_rows
    ]

    delay_distribution = [
        {'tier': tier, 'count': count}
        for tier, count in risk_counts.items()
        if count > 0
    ]

    notifications = (
        Notification.query.filter_by(user_id=user_id)
        .order_by(Notification.created_at.desc())
        .limit(8)
        .all()
    )

    return (
        jsonify(
            {
                'stats': {
                    'total_projects': total_projects,
                    'planned_budget': round(planned_budget, 2),
                    'predicted_cost': round(predicted_total, 2),
                    'actual_expenditure': round(actual_expenditure, 2),
                    'average_progress': f"{avg_progress}%",
                    'high_risk_projects': high_risk_count,
                },
                'cost_comparison': cost_comparison,
                'progress_series': progress_series,
                'delay_distribution': delay_distribution,
                'recent_projects': recent_projects,
                'high_risk_alerts': high_risk_alerts,
                'notifications': [
                    {
                        'id': n.id,
                        'title': n.title,
                        'message': n.message,
                        'severity': n.severity,
                        'is_read': n.is_read,
                        'created_at': n.created_at.isoformat() if n.created_at else None,
                    }
                    for n in notifications
                ],
            }
        ),
        200,
    )
