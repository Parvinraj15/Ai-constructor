from datetime import datetime, timezone
from app.extensions import db
from app.models.user import PKType


class Project(db.Model):
    __tablename__ = 'projects'

    id = db.Column(PKType, primary_key=True, autoincrement=True)
    user_id = db.Column(PKType, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    project_name = db.Column(db.String(160), nullable=False)
    project_type = db.Column(db.String(80), nullable=False)
    construction_location = db.Column(db.String(160), nullable=False)
    land_area = db.Column(db.Numeric(12, 2), nullable=False)
    built_up_area = db.Column(db.Numeric(12, 2), nullable=False)
    num_floors = db.Column(db.Integer, nullable=False)
    start_date = db.Column(db.Date, nullable=False)
    expected_completion_date = db.Column(db.Date, nullable=False)
    construction_quality = db.Column(
        db.Enum('Economy', 'Standard', 'Premium', 'Grade-A Industrial', name='quality_enum'),
        nullable=False,
        default='Standard',
    )
    material_requirements = db.Column(db.Text, nullable=True)
    estimated_labour_count = db.Column(db.Integer, nullable=False)
    planned_budget = db.Column(db.Numeric(14, 2), nullable=False)
    status = db.Column(
        db.Enum('Planned', 'In Progress', 'Delayed', 'Completed', 'On Hold', name='project_status_enum'),
        nullable=False,
        default='Planned',
    )
    created_at = db.Column(
        db.DateTime, nullable=False, default=lambda: datetime.now(timezone.utc)
    )
    updated_at = db.Column(
        db.DateTime,
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    owner = db.relationship('User', back_populates='projects')
    tasks = db.relationship('ProjectTask', back_populates='project', cascade='all, delete-orphan')
    expenses = db.relationship('ProjectExpense', back_populates='project', cascade='all, delete-orphan')
    progress_updates = db.relationship(
        'ProgressUpdate', back_populates='project', cascade='all, delete-orphan'
    )
    cost_predictions = db.relationship(
        'CostPrediction', back_populates='project', cascade='all, delete-orphan'
    )
    delay_predictions = db.relationship(
        'DelayPrediction', back_populates='project', cascade='all, delete-orphan'
    )

    def to_dict(self) -> dict:
        return {
            'id': self.id,
            'user_id': self.user_id,
            'project_name': self.project_name,
            'project_type': self.project_type,
            'construction_location': self.construction_location,
            'land_area': float(self.land_area),
            'built_up_area': float(self.built_up_area),
            'num_floors': self.num_floors,
            'start_date': self.start_date.isoformat() if self.start_date else None,
            'expected_completion_date': (
                self.expected_completion_date.isoformat() if self.expected_completion_date else None
            ),
            'construction_quality': self.construction_quality,
            'material_requirements': self.material_requirements,
            'estimated_labour_count': self.estimated_labour_count,
            'planned_budget': float(self.planned_budget),
            'status': self.status,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }


class ProjectTask(db.Model):
    __tablename__ = 'project_tasks'

    id = db.Column(PKType, primary_key=True, autoincrement=True)
    project_id = db.Column(
        PKType, db.ForeignKey('projects.id', ondelete='CASCADE'), nullable=False
    )
    title = db.Column(db.String(180), nullable=False)
    assigned_to = db.Column(db.String(120), nullable=True)
    start_date = db.Column(db.Date, nullable=True)
    due_date = db.Column(db.Date, nullable=True)
    status = db.Column(
        db.Enum('Pending', 'In Progress', 'Completed', 'Delayed', name='task_status_enum'),
        nullable=False,
        default='Pending',
    )
    planned_progress = db.Column(db.Numeric(5, 2), nullable=False, default=0)
    actual_progress = db.Column(db.Numeric(5, 2), nullable=False, default=0)
    is_critical = db.Column(db.Boolean, nullable=False, default=False)
    created_at = db.Column(
        db.DateTime, nullable=False, default=lambda: datetime.now(timezone.utc)
    )
    updated_at = db.Column(
        db.DateTime,
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    project = db.relationship('Project', back_populates='tasks')


class Material(db.Model):
    __tablename__ = 'materials'

    id = db.Column(PKType, primary_key=True, autoincrement=True)
    name = db.Column(db.String(100), nullable=False, unique=True)
    unit = db.Column(db.String(40), nullable=False)
    category = db.Column(db.String(80), nullable=False)
    description = db.Column(db.String(255), nullable=True)
    created_at = db.Column(
        db.DateTime, nullable=False, default=lambda: datetime.now(timezone.utc)
    )


class MaterialPrice(db.Model):
    __tablename__ = 'material_prices'

    id = db.Column(PKType, primary_key=True, autoincrement=True)
    material_id = db.Column(
        PKType, db.ForeignKey('materials.id', ondelete='CASCADE'), nullable=False
    )
    unit_price = db.Column(db.Numeric(12, 2), nullable=False)
    supplier = db.Column(db.String(150), nullable=False)
    recorded_date = db.Column(db.Date, nullable=False)
    is_forecast = db.Column(db.Boolean, nullable=False, default=False)
    updated_by = db.Column(
        PKType, db.ForeignKey('users.id', ondelete='SET NULL'), nullable=True
    )
    created_at = db.Column(
        db.DateTime, nullable=False, default=lambda: datetime.now(timezone.utc)
    )


class ProjectExpense(db.Model):
    __tablename__ = 'project_expenses'

    id = db.Column(PKType, primary_key=True, autoincrement=True)
    project_id = db.Column(
        PKType, db.ForeignKey('projects.id', ondelete='CASCADE'), nullable=False
    )
    category = db.Column(
        db.Enum('Materials', 'Labour', 'Equipment', 'Permits', 'Other', name='expense_cat_enum'),
        nullable=False,
    )
    description = db.Column(db.String(255), nullable=True)
    amount = db.Column(db.Numeric(14, 2), nullable=False)
    expense_date = db.Column(db.Date, nullable=False)
    created_by = db.Column(
        PKType, db.ForeignKey('users.id', ondelete='SET NULL'), nullable=True
    )
    created_at = db.Column(
        db.DateTime, nullable=False, default=lambda: datetime.now(timezone.utc)
    )

    project = db.relationship('Project', back_populates='expenses')


class ProgressUpdate(db.Model):
    __tablename__ = 'progress_updates'

    id = db.Column(PKType, primary_key=True, autoincrement=True)
    project_id = db.Column(
        PKType, db.ForeignKey('projects.id', ondelete='CASCADE'), nullable=False
    )
    update_date = db.Column(db.Date, nullable=False)
    planned_progress = db.Column(db.Numeric(5, 2), nullable=False)
    actual_progress = db.Column(db.Numeric(5, 2), nullable=False)
    notes = db.Column(db.Text, nullable=True)
    logged_by = db.Column(
        PKType, db.ForeignKey('users.id', ondelete='SET NULL'), nullable=True
    )
    created_at = db.Column(
        db.DateTime, nullable=False, default=lambda: datetime.now(timezone.utc)
    )

    project = db.relationship('Project', back_populates='progress_updates')


class CostPrediction(db.Model):
    __tablename__ = 'cost_predictions'

    id = db.Column(PKType, primary_key=True, autoincrement=True)
    project_id = db.Column(
        PKType, db.ForeignKey('projects.id', ondelete='CASCADE'), nullable=False
    )
    model_name = db.Column(db.String(80), nullable=False)
    planned_budget = db.Column(db.Numeric(14, 2), nullable=False)
    predicted_cost = db.Column(db.Numeric(14, 2), nullable=False)
    budget_difference = db.Column(db.Numeric(14, 2), nullable=False)
    overrun_risk = db.Column(
        db.Enum('Low', 'Medium', 'High', name='overrun_risk_enum'), nullable=False
    )
    input_snapshot_json = db.Column(db.JSON, nullable=True)
    created_by = db.Column(
        PKType, db.ForeignKey('users.id', ondelete='SET NULL'), nullable=True
    )
    created_at = db.Column(
        db.DateTime, nullable=False, default=lambda: datetime.now(timezone.utc)
    )

    project = db.relationship('Project', back_populates='cost_predictions')


class DelayPrediction(db.Model):
    __tablename__ = 'delay_predictions'

    id = db.Column(PKType, primary_key=True, autoincrement=True)
    project_id = db.Column(
        PKType, db.ForeignKey('projects.id', ondelete='CASCADE'), nullable=False
    )
    model_name = db.Column(db.String(80), nullable=False)
    delay_risk_level = db.Column(
        db.Enum('Low', 'Medium', 'High', name='delay_risk_enum'), nullable=False
    )
    delay_probability = db.Column(db.Numeric(5, 4), nullable=False)
    estimated_delay_days = db.Column(db.Numeric(6, 1), nullable=True)
    input_snapshot_json = db.Column(db.JSON, nullable=True)
    created_by = db.Column(
        PKType, db.ForeignKey('users.id', ondelete='SET NULL'), nullable=True
    )
    created_at = db.Column(
        db.DateTime, nullable=False, default=lambda: datetime.now(timezone.utc)
    )

    project = db.relationship('Project', back_populates='delay_predictions')


class RiskFactor(db.Model):
    __tablename__ = 'risk_factors'

    id = db.Column(PKType, primary_key=True, autoincrement=True)
    project_id = db.Column(
        PKType, db.ForeignKey('projects.id', ondelete='CASCADE'), nullable=False
    )
    prediction_type = db.Column(
        db.Enum('cost', 'delay', name='prediction_type_enum'), nullable=False
    )
    prediction_id = db.Column(PKType, nullable=False)
    feature_name = db.Column(db.String(120), nullable=False)
    feature_value = db.Column(db.String(120), nullable=True)
    shap_value = db.Column(db.Numeric(18, 4), nullable=False)
    impact_direction = db.Column(
        db.Enum('positive', 'negative', name='impact_dir_enum'), nullable=False
    )
    created_at = db.Column(
        db.DateTime, nullable=False, default=lambda: datetime.now(timezone.utc)
    )


class Recommendation(db.Model):
    __tablename__ = 'recommendations'

    id = db.Column(PKType, primary_key=True, autoincrement=True)
    project_id = db.Column(
        PKType, db.ForeignKey('projects.id', ondelete='CASCADE'), nullable=False
    )
    source_type = db.Column(
        db.Enum('rule_based', 'model_insight', name='rec_source_enum'),
        nullable=False,
        default='rule_based',
    )
    category = db.Column(db.String(80), nullable=False)
    severity = db.Column(
        db.Enum('Info', 'Warning', 'Critical', name='rec_severity_enum'),
        nullable=False,
        default='Info',
    )
    recommendation_text = db.Column(db.Text, nullable=False)
    is_resolved = db.Column(db.Boolean, nullable=False, default=False)
    created_at = db.Column(
        db.DateTime, nullable=False, default=lambda: datetime.now(timezone.utc)
    )


class Notification(db.Model):
    __tablename__ = 'notifications'

    id = db.Column(PKType, primary_key=True, autoincrement=True)
    user_id = db.Column(PKType, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    project_id = db.Column(
        PKType, db.ForeignKey('projects.id', ondelete='CASCADE'), nullable=True
    )
    title = db.Column(db.String(160), nullable=False)
    message = db.Column(db.Text, nullable=False)
    severity = db.Column(
        db.Enum('info', 'warning', 'danger', name='notif_severity_enum'),
        nullable=False,
        default='info',
    )
    is_read = db.Column(db.Boolean, nullable=False, default=False)
    created_at = db.Column(
        db.DateTime, nullable=False, default=lambda: datetime.now(timezone.utc)
    )
