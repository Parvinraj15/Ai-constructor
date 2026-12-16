from io import BytesIO
from flask import Blueprint, jsonify, send_file
from flask_jwt_extended import get_jwt_identity, jwt_required
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle
from sqlalchemy import func
from app.extensions import db
from app.models import (
    CostPrediction,
    DelayPrediction,
    ProgressUpdate,
    Project,
    ProjectExpense,
    ProjectTask,
    Recommendation,
    RiskFactor,
)

reports_bp = Blueprint('reports', __name__, url_prefix='/api/reports')


@reports_bp.get('/<int:project_id>')
@jwt_required()
def download_project_report(project_id: int):
    user_id = int(get_jwt_identity())
    project = Project.query.filter_by(id=project_id, user_id=user_id).first()
    if not project:
        return jsonify({'error': 'Project not found.'}), 404

    actual_spend = float(
        db.session.query(func.coalesce(func.sum(ProjectExpense.amount), 0))
        .filter(ProjectExpense.project_id == project.id)
        .scalar()
        or 0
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
    latest_prog = (
        ProgressUpdate.query.filter_by(project_id=project.id)
        .order_by(ProgressUpdate.update_date.desc(), ProgressUpdate.id.desc())
        .first()
    )
    total_tasks = ProjectTask.query.filter_by(project_id=project.id).count()
    completed_tasks = ProjectTask.query.filter_by(project_id=project.id, status='Completed').count()
    risk_factors = (
        RiskFactor.query.filter_by(project_id=project.id)
        .order_by(RiskFactor.id.desc())
        .limit(8)
        .all()
    )
    recommendations = (
        Recommendation.query.filter_by(project_id=project.id)
        .order_by(Recommendation.created_at.desc())
        .limit(8)
        .all()
    )

    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter, title=f'Vivega Builders Report - {project.project_name}')
    styles = getSampleStyleSheet()
    elements = []

    elements.append(Paragraph('Vivega Builders — Project Cost &amp; Delay Risk Report', styles['Title']))
    elements.append(Spacer(1, 8))
    elements.append(Paragraph(f'<b>Project:</b> {project.project_name}', styles['Heading2']))
    elements.append(Spacer(1, 6))

    overview_rows = [
        ['Field', 'Value'],
        ['Project Type / Quality', f'{project.project_type} ({project.construction_quality})'],
        ['Location', project.construction_location],
        ['Land / Built-up Area', f'{float(project.land_area):,.0f} / {float(project.built_up_area):,.0f} sq.ft'],
        ['Floors / Workforce', f'{project.num_floors} Floors / {project.estimated_labour_count} Workers'],
        ['Timeline', f'{project.start_date} to {project.expected_completion_date} ({project.status})'],
        ['Planned Budget', f'{float(project.planned_budget):,.2f}'],
        ['Actual Expenditure', f'{actual_spend:,.2f}'],
    ]

    if latest_cost:
        overview_rows.append(['Predicted Cost (' + latest_cost.model_name + ')', f'{float(latest_cost.predicted_cost):,.2f}'])
        overview_rows.append(['Cost Variance', f'{float(latest_cost.budget_difference):+,.2f} ({latest_cost.overrun_risk} Risk)'])
    else:
        overview_rows.append(['Predicted Cost', 'Not run yet'])

    if latest_delay:
        days_str = (
            f' | Est. Delay: {float(latest_delay.estimated_delay_days)} days'
            if latest_delay.estimated_delay_days is not None
            else ''
        )
        overview_rows.append(
            [
                'Delay Risk (' + latest_delay.model_name + ')',
                f'{latest_delay.delay_risk_level} ({float(latest_delay.delay_probability)*100:.1f}% prob{days_str})',
            ]
        )
    else:
        overview_rows.append(['Delay Risk', 'Not assessed yet'])

    prog_text = (
        f'Actual: {float(latest_prog.actual_progress):.1f}% vs Planned: {float(latest_prog.planned_progress):.1f}% '
        if latest_prog
        else 'No progress updates logged '
    )
    overview_rows.append(['Progress & Tasks', f'{prog_text}({completed_tasks}/{total_tasks} tasks completed)'])

    table = Table(overview_rows, colWidths=[210, 320])
    table.setStyle(
        TableStyle(
            [
                ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1E1B18')),
                ('TEXTCOLOR', (0, 0), (-1, 0), colors.HexColor('#E59A1A')),
                ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                ('FONTSIZE', (0, 0), (-1, -1), 9),
                ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#D6D3D1')),
                ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#F5F2EC')]),
                ('VALIGN', (0, 0), (-1, -1), 'TOP'),
                ('LEFTPADDING', (0, 0), (-1, -1), 8),
                ('RIGHTPADDING', (0, 0), (-1, -1), 8),
                ('TOPPADDING', (0, 0), (-1, -1), 6),
                ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
            ]
        )
    )
    elements.append(table)
    elements.append(Spacer(1, 14))

    elements.append(Paragraph('SHAP Explainability — Main Risk &amp; Cost Factors', styles['Heading3']))
    if risk_factors:
        rf_rows = [['Type', 'Feature', 'Value', 'SHAP Impact']]
        for rf in risk_factors:
            rf_rows.append([
                rf.prediction_type.upper(),
                rf.feature_name,
                rf.feature_value or '',
                f'{float(rf.shap_value):+.4f} ({rf.impact_direction})',
            ])
        rf_table = Table(rf_rows, colWidths=[65, 175, 140, 150])
        rf_table.setStyle(
            TableStyle(
                [
                    ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#2B2622')),
                    ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
                    ('FONTSIZE', (0, 0), (-1, -1), 8.5),
                    ('GRID', (0, 0), (-1, -1), 0.4, colors.HexColor('#D6D3D1')),
                    ('LEFTPADDING', (0, 0), (-1, -1), 6),
                    ('TOPPADDING', (0, 0), (-1, -1), 5),
                    ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
                ]
            )
        )
        elements.append(rf_table)
    else:
        elements.append(Paragraph('No SHAP risk factors saved for this project yet.', styles['Normal']))

    elements.append(Spacer(1, 14))
    elements.append(Paragraph('Corrective Recommendations', styles['Heading3']))
    if recommendations:
        for rec in recommendations:
            elements.append(
                Paragraph(
                    f'&bull; <b>[{rec.source_type}] {rec.category} ({rec.severity}):</b> {rec.recommendation_text}',
                    styles['Normal'],
                )
            )
            elements.append(Spacer(1, 4))
    else:
        elements.append(Paragraph('No recommendations generated yet.', styles['Normal']))

    doc.build(elements)
    buffer.seek(0)
    return send_file(
        buffer,
        mimetype='application/pdf',
        as_attachment=True,
        download_name=f'sb_builders_project_{project.id}_report.pdf',
    )
