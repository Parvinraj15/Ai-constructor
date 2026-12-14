from datetime import date, timedelta
from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required
from app.extensions import db
from app.models import Material, MaterialPrice
from app.utils.validators import parse_iso_date

materials_bp = Blueprint('materials', __name__, url_prefix='/api')


def _compute_linear_forecast(observed_rows: list[MaterialPrice], periods: int = 3) -> list[dict]:
    """Compute a simple linear trend forecast strictly from >= 2 observed historical prices."""
    if len(observed_rows) < 2:
        return []

    n = len(observed_rows)
    xs = list(range(n))
    ys = [float(r.unit_price) for r in observed_rows]

    mean_x = sum(xs) / n
    mean_y = sum(ys) / n
    denom = sum((x - mean_x) ** 2 for x in xs)
    slope = sum((x - mean_x) * (y - mean_y) for x, y in zip(xs, ys)) / denom if denom else 0.0
    intercept = mean_y - slope * mean_x

    last_date = observed_rows[-1].recorded_date
    forecast_points = []
    for step in range(1, periods + 1):
        proj_val = max(0.0, round(intercept + slope * (n - 1 + step), 2))
        proj_date = last_date + timedelta(days=30 * step)
        forecast_points.append(
            {
                'recorded_date': proj_date.isoformat(),
                'unit_price': proj_val,
                'is_forecast': True,
                'source': 'Linear Trend Forecast (Derived from Historical Logs)',
            }
        )
    return forecast_points


@materials_bp.get('/materials')
@jwt_required()
def list_materials():
    materials = Material.query.order_by(Material.id.asc()).all()
    results = []
    for mat in materials:
        observed = (
            MaterialPrice.query.filter_by(material_id=mat.id, is_forecast=False)
            .order_by(MaterialPrice.recorded_date.desc(), MaterialPrice.id.desc())
            .limit(2)
            .all()
        )
        latest = observed[0] if observed else None
        prev = observed[1] if len(observed) > 1 else None

        change_pct = None
        if latest and prev and float(prev.unit_price) > 0:
            change_pct = round(
                ((float(latest.unit_price) - float(prev.unit_price)) / float(prev.unit_price)) * 100.0,
                2,
            )

        results.append(
            {
                'id': mat.id,
                'name': mat.name,
                'unit': mat.unit,
                'category': mat.category,
                'description': mat.description,
                'current_price': float(latest.unit_price) if latest else None,
                'supplier': latest.supplier if latest else None,
                'last_updated': latest.recorded_date.isoformat() if latest else None,
                'price_change_pct': change_pct,
                'has_observed_prices': latest is not None,
            }
        )

    return jsonify({'materials': results}), 200


@materials_bp.post('/materials')
@jwt_required()
def create_material():
    data = request.get_json(silent=True) or {}
    name = (data.get('name') or '').strip()
    unit = (data.get('unit') or '').strip()
    category = (data.get('category') or '').strip()

    if len(name) < 2:
        return jsonify({'error': 'Type correctly: Material name must be at least 2 characters.'}), 400
    if len(unit) < 1:
        return jsonify({'error': 'Type correctly: Enter the unit (e.g., 50 kg Bag, Metric Ton).'}), 400
    if len(category) < 2:
        return jsonify({'error': 'Type correctly: Enter a material category.'}), 400

    if Material.query.filter(Material.name.ilike(name)).first():
        return jsonify({'error': f'Material "{name}" already exists.'}), 409

    mat = Material(
        name=name,
        unit=unit,
        category=category,
        description=(data.get('description') or '').strip() or None,
    )
    db.session.add(mat)
    db.session.commit()

    return (
        jsonify(
            {
                'message': 'Material created successfully.',
                'material': {
                    'id': mat.id,
                    'name': mat.name,
                    'unit': mat.unit,
                    'category': mat.category,
                    'description': mat.description,
                    'current_price': None,
                    'supplier': None,
                    'last_updated': None,
                    'price_change_pct': None,
                    'has_observed_prices': False,
                },
            }
        ),
        201,
    )


@materials_bp.get('/material-prices')
@jwt_required()
def list_material_prices():
    material_id = request.args.get('material_id', type=int)

    query = MaterialPrice.query.filter_by(is_forecast=False)
    if material_id:
        query = query.filter_by(material_id=material_id)

    observed_rows = query.order_by(
        MaterialPrice.recorded_date.asc(), MaterialPrice.id.asc()
    ).all()

    material_map = {m.id: m for m in Material.query.all()}
    observed_payload = [
        {
            'id': row.id,
            'material_id': row.material_id,
            'material_name': material_map[row.material_id].name if row.material_id in material_map else None,
            'unit': material_map[row.material_id].unit if row.material_id in material_map else None,
            'unit_price': float(row.unit_price),
            'supplier': row.supplier,
            'recorded_date': row.recorded_date.isoformat(),
            'is_forecast': False,
        }
        for row in observed_rows
    ]

    forecast_payload = []
    if material_id:
        forecast_payload = _compute_linear_forecast(observed_rows)

    return (
        jsonify(
            {
                'observed_prices': observed_payload,
                'forecast_prices': forecast_payload,
                'forecast_note': (
                    'Forecast points are linear projections derived solely from recorded historical observations.'
                    if forecast_payload
                    else 'Record at least 2 historical price entries for this material to compute a trend forecast.'
                ),
            }
        ),
        200,
    )


@materials_bp.post('/material-prices')
@jwt_required()
def add_material_price():
    user_id = int(get_jwt_identity())
    data = request.get_json(silent=True) or {}

    try:
        material_id = int(data.get('material_id'))
    except (TypeError, ValueError):
        return jsonify({'error': 'Type correctly: Select a valid material.'}), 400

    material = db.session.get(Material, material_id)
    if not material:
        return jsonify({'error': 'Material not found.'}), 404

    try:
        unit_price = float(data.get('unit_price'))
    except (TypeError, ValueError):
        unit_price = -1
    if unit_price <= 0:
        return jsonify({'error': 'Type correctly: Unit price must be greater than 0.'}), 400

    supplier = (data.get('supplier') or '').strip()
    if len(supplier) < 2:
        return jsonify({'error': 'Type correctly: Enter the supplier name (at least 2 characters).'}), 400

    recorded_date = parse_iso_date(data.get('recorded_date')) or date.today()
    entry = MaterialPrice(
        material_id=material.id,
        unit_price=unit_price,
        supplier=supplier,
        recorded_date=recorded_date,
        is_forecast=False,
        updated_by=user_id,
    )
    db.session.add(entry)
    db.session.commit()

    return (
        jsonify(
            {
                'message': f'Observed price recorded for {material.name}.',
                'price_entry': {
                    'id': entry.id,
                    'material_id': entry.material_id,
                    'material_name': material.name,
                    'unit_price': float(entry.unit_price),
                    'supplier': entry.supplier,
                    'recorded_date': entry.recorded_date.isoformat(),
                    'is_forecast': False,
                },
            }
        ),
        201,
    )
