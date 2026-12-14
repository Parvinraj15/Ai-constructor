from datetime import date
from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required
from sqlalchemy import func
from app.extensions import db
from app.models import (
    Notification,
    ProgressUpdate,
    Project,
    ProjectExpense,
    ProjectTask,
    Recommendation,
)
from app.utils.validators import (
    VALID_EXPENSE_CATEGORIES,
    VALID_TASK_STATUSES,
    parse_iso_date,
)

progress_bp = Blueprint('progress', __name__, url_prefix='/api')


def _get_owned_project(project_id: int, user_id: int) -> Project | None:
    return Project.query.filter_by(id=project_id, user_id=user_id).first()


def _parse_pct(raw_val, default: float = 0.0) -> float | None:
    if raw_val is None or raw_val == '':
        return default
    try:
        val = float(raw_val)
        return val if 0.0 <= val <= 100.0 else None
    except (TypeError, ValueError):
        return None


@progress_bp.post('/projects/<int:project_id>/tasks')
@jwt_required()
def create_task(project_id: int):
    user_id = int(get_jwt_identity())
    project = _get_owned_project(project_id, user_id)
    if not project:
        return jsonify({'error': 'Project not found.'}), 404

    data = request.get_json(silent=True) or {}
    title = (data.get('title') or '').strip()
    if len(title) < 2:
        return jsonify({'error': 'Type correctly: Enter a task title (at least 2 characters).'}), 400

    status = (data.get('status') or 'Pending').strip()
    if status not in VALID_TASK_STATUSES:
        return jsonify({'error': 'Type correctly: Invalid task status.'}), 400

    planned_pct = _parse_pct(data.get('planned_progress'), 0.0)
    actual_pct = _parse_pct(data.get('actual_progress'), 0.0)
    if planned_pct is None or actual_pct is None:
        return jsonify({'error': 'Type correctly: Progress values must be between 0 and 100.'}), 400

    start_d = parse_iso_date(data.get('start_date'))
    due_d = parse_iso_date(data.get('due_date'))
    if start_d and due_d and due_d < start_d:
        return jsonify({'error': 'Type correctly: Task due date cannot be earlier than start date.'}), 400

    task = ProjectTask(
        project_id=project.id,
        title=title,
        assigned_to=(data.get('assigned_to') or '').strip() or None,
        start_date=start_d,
        due_date=due_d,
        status=status,
        planned_progress=planned_pct,
        actual_progress=actual_pct,
        is_critical=bool(data.get('is_critical', False)),
    )
    db.session.add(task)
    db.session.commit()

    return (
        jsonify(
            {
                'message': 'Task created successfully.',
                'task': {
                    'id': task.id,
                    'project_id': task.project_id,
                    'title': task.title,
                    'assigned_to': task.assigned_to,
                    'start_date': task.start_date.isoformat() if task.start_date else None,
                    'due_date': task.due_date.isoformat() if task.due_date else None,
                    'status': task.status,
                    'planned_progress': float(task.planned_progress),
                    'actual_progress': float(task.actual_progress),
                    'is_critical': task.is_critical,
                },
            }
        ),
        201,
    )


@progress_bp.put('/projects/<int:project_id>/tasks/<int:task_id>')
@jwt_required()
def update_task(project_id: int, task_id: int):
    user_id = int(get_jwt_identity())
    project = _get_owned_project(project_id, user_id)
    if not project:
        return jsonify({'error': 'Project not found.'}), 404

    task = ProjectTask.query.filter_by(id=task_id, project_id=project.id).first()
    if not task:
        return jsonify({'error': 'Task not found.'}), 404

    data = request.get_json(silent=True) or {}
    if 'title' in data:
        title = (data.get('title') or '').strip()
        if len(title) < 2:
            return jsonify({'error': 'Type correctly: Task title must be at least 2 characters.'}), 400
        task.title = title

    if 'status' in data:
        status = (data.get('status') or '').strip()
        if status not in VALID_TASK_STATUSES:
            return jsonify({'error': 'Type correctly: Invalid task status.'}), 400
        task.status = status
        if status == 'Completed' and 'actual_progress' not in data:
            task.actual_progress = 100.0

    if 'planned_progress' in data:
        val = _parse_pct(data.get('planned_progress'))
        if val is None:
            return jsonify({'error': 'Type correctly: Planned progress must be 0 to 100.'}), 400
        task.planned_progress = val

    if 'actual_progress' in data:
        val = _parse_pct(data.get('actual_progress'))
        if val is None:
            return jsonify({'error': 'Type correctly: Actual progress must be 0 to 100.'}), 400
        task.actual_progress = val

    if 'assigned_to' in data:
        task.assigned_to = (data.get('assigned_to') or '').strip() or None
    if 'is_critical' in data:
        task.is_critical = bool(data.get('is_critical'))

    db.session.commit()
    return (
        jsonify(
            {
                'message': 'Task updated successfully.',
                'task': {
                    'id': task.id,
                    'project_id': task.project_id,
                    'title': task.title,
                    'assigned_to': task.assigned_to,
                    'start_date': task.start_date.isoformat() if task.start_date else None,
                    'due_date': task.due_date.isoformat() if task.due_date else None,
                    'status': task.status,
                    'planned_progress': float(task.planned_progress),
                    'actual_progress': float(task.actual_progress),
                    'is_critical': task.is_critical,
                },
            }
        ),
        200,
    )


@progress_bp.delete('/projects/<int:project_id>/tasks/<int:task_id>')
@jwt_required()
def delete_task(project_id: int, task_id: int):
    user_id = int(get_jwt_identity())
    project = _get_owned_project(project_id, user_id)
    if not project:
        return jsonify({'error': 'Project not found.'}), 404

    task = ProjectTask.query.filter_by(id=task_id, project_id=project.id).first()
    if not task:
        return jsonify({'error': 'Task not found.'}), 404

    db.session.delete(task)
    db.session.commit()
    return jsonify({'message': 'Task deleted successfully.'}), 200


@progress_bp.post('/projects/<int:project_id>/expenses')
@jwt_required()
def add_expense(project_id: int):
    user_id = int(get_jwt_identity())
    project = _get_owned_project(project_id, user_id)
    if not project:
        return jsonify({'error': 'Project not found.'}), 404

    data = request.get_json(silent=True) or {}
    category = (data.get('category') or '').strip()
    if category not in VALID_EXPENSE_CATEGORIES:
        return jsonify({'error': 'Type correctly: Invalid expense category.'}), 400

    try:
        amount = float(data.get('amount'))
    except (TypeError, ValueError):
        amount = -1
    if amount <= 0:
        return jsonify({'error': 'Type correctly: Expense amount must be greater than 0.'}), 400

    expense_date = parse_iso_date(data.get('expense_date')) or date.today()
    expense = ProjectExpense(
        project_id=project.id,
        category=category,
        description=(data.get('description') or '').strip() or None,
        amount=amount,
        expense_date=expense_date,
        created_by=user_id,
    )
    db.session.add(expense)
    db.session.flush()

    total_spent = float(
        db.session.query(func.coalesce(func.sum(ProjectExpense.amount), 0))
        .filter(ProjectExpense.project_id == project.id)
        .scalar()
        or 0
    )
    if total_spent > float(project.planned_budget):
        variance = round(total_spent - float(project.planned_budget), 2)
        db.session.add(
            Recommendation(
                project_id=project.id,
                source_type='rule_based',
                category='Budget Variance',
                severity='Warning',
                recommendation_text=(
                    f"Actual expenditure ({total_spent:.2f}) exceeds planned budget "
                    f"({float(project.planned_budget):.2f}) by {variance:.2f}. Review material and labour allocations."
                ),
            )
        )
        db.session.add(
            Notification(
                user_id=user_id,
                project_id=project.id,
                title='Budget Overrun Warning',
                message=f"{project.project_name} actual expenditure exceeded planned budget by {variance:.2f}.",
                severity='warning',
            )
        )

    db.session.commit()
    return (
        jsonify(
            {
                'message': 'Expense logged successfully.',
                'expense': {
                    'id': expense.id,
                    'category': expense.category,
                    'description': expense.description,
                    'amount': float(expense.amount),
                    'expense_date': expense.expense_date.isoformat(),
                },
                'total_expenditure': round(total_spent, 2),
            }
        ),
        201,
    )


@progress_bp.post('/progress')
@jwt_required()
def log_progress():
    user_id = int(get_jwt_identity())
    data = request.get_json(silent=True) or {}
    try:
        project_id = int(data.get('project_id'))
    except (TypeError, ValueError):
        return jsonify({'error': 'Type correctly: Valid project_id is required.'}), 400

    project = _get_owned_project(project_id, user_id)
    if not project:
        return jsonify({'error': 'Project not found.'}), 404

    planned_pct = _parse_pct(data.get('planned_progress'), None)
    actual_pct = _parse_pct(data.get('actual_progress'), None)
    if planned_pct is None or actual_pct is None:
        return jsonify({'error': 'Type correctly: Planned and actual progress must be between 0 and 100.'}), 400

    update_date = parse_iso_date(data.get('update_date')) or date.today()
    entry = ProgressUpdate(
        project_id=project.id,
        update_date=update_date,
        planned_progress=planned_pct,
        actual_progress=actual_pct,
        notes=(data.get('notes') or '').strip() or None,
        logged_by=user_id,
    )
    db.session.add(entry)

    if actual_pct + 5.0 < planned_pct:
        gap = round(planned_pct - actual_pct, 1)
        db.session.add(
            Recommendation(
                project_id=project.id,
                source_type='rule_based',
                category='Schedule Control',
                severity='Warning',
                recommendation_text=(
                    f"Actual progress ({actual_pct:.1f}%) trails planned progress ({planned_pct:.1f}%) "
                    f"by {gap}%. Review critical-path tasks and crew allocation."
                ),
            )
        )
        db.session.add(
            Notification(
                user_id=user_id,
                project_id=project.id,
                title='Schedule Slippage Notice',
                message=f"{project.project_name} is {gap}% behind planned progress as of {update_date.isoformat()}.",
                severity='warning',
            )
        )

    db.session.commit()
    return (
        jsonify(
            {
                'message': 'Progress update recorded.',
                'progress_update': {
                    'id': entry.id,
                    'project_id': entry.project_id,
                    'update_date': entry.update_date.isoformat(),
                    'planned_progress': float(entry.planned_progress),
                    'actual_progress': float(entry.actual_progress),
                    'notes': entry.notes,
                },
            }
        ),
        201,
    )


@progress_bp.get('/projects/<int:project_id>/progress')
@jwt_required()
def get_project_progress(project_id: int):
    user_id = int(get_jwt_identity())
    project = _get_owned_project(project_id, user_id)
    if not project:
        return jsonify({'error': 'Project not found.'}), 404

    tasks = (
        ProjectTask.query.filter_by(project_id=project.id)
        .order_by(ProjectTask.due_date.asc(), ProjectTask.id.asc())
        .all()
    )
    updates = (
        ProgressUpdate.query.filter_by(project_id=project.id)
        .order_by(ProgressUpdate.update_date.asc(), ProgressUpdate.id.asc())
        .all()
    )
    expenses = (
        ProjectExpense.query.filter_by(project_id=project.id)
        .order_by(ProjectExpense.expense_date.desc(), ProjectExpense.id.desc())
        .all()
    )
    recommendations = (
        Recommendation.query.filter_by(project_id=project.id)
        .order_by(Recommendation.created_at.desc())
        .limit(10)
        .all()
    )

    status_counts = {'Pending': 0, 'In Progress': 0, 'Completed': 0, 'Delayed': 0}
    for t in tasks:
        if t.status in status_counts:
            status_counts[t.status] += 1

    latest = updates[-1] if updates else None
    total_spent = sum(float(ex.amount) for ex in expenses)

    return (
        jsonify(
            {
                'project': project.to_dict(),
                'summary': {
                    'planned_progress': float(latest.planned_progress) if latest else 0.0,
                    'actual_progress': float(latest.actual_progress) if latest else 0.0,
                    'total_expenditure': round(total_spent, 2),
                    'task_breakdown': [
                        {'status': k, 'count': v} for k, v in status_counts.items() if v > 0
                    ],
                },
                'tasks': [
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
                ],
                'progress_updates': [
                    {
                        'id': u.id,
                        'update_date': u.update_date.isoformat(),
                        'planned_progress': float(u.planned_progress),
                        'actual_progress': float(u.actual_progress),
                        'notes': u.notes,
                    }
                    for u in updates
                ],
                'expenses': [
                    {
                        'id': ex.id,
                        'category': ex.category,
                        'description': ex.description,
                        'amount': float(ex.amount),
                        'expense_date': ex.expense_date.isoformat(),
                    }
                    for ex in expenses
                ],
                'recommendations': [
                    {
                        'id': r.id,
                        'source_type': r.source_type,
                        'category': r.category,
                        'severity': r.severity,
                        'recommendation_text': r.recommendation_text,
                    }
                    for r in recommendations
                ],
            }
        ),
        200,
    )
