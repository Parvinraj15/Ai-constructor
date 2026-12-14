"""Deterministic rule-based recommendation engine separated clearly from ML predictions."""


def generate_cost_recommendations(
    *,
    predicted_cost: float,
    planned_budget: float | None,
    material_cost: float,
    labour_cost: float,
    equipment_cost: float,
    num_floors: int,
) -> list[dict]:
    recommendations: list[dict] = []

    if planned_budget and planned_budget > 0:
        diff = predicted_cost - planned_budget
        pct = (diff / planned_budget) * 100.0
        if pct > 12.0:
            recommendations.append(
                {
                    'source_type': 'rule_based',
                    'category': 'Budget Overrun Alert',
                    'severity': 'Critical',
                    'text': (
                        f"Predicted cost exceeds planned budget by {pct:.1f}% ({diff:,.2f}). "
                        "Conduct value engineering on finishing specifications and lock supplier rate contracts."
                    ),
                }
            )
        elif pct > 3.0:
            recommendations.append(
                {
                    'source_type': 'rule_based',
                    'category': 'Budget Buffer Advisory',
                    'severity': 'Warning',
                    'text': (
                        f"Predicted cost sits {pct:.1f}% above planned budget. "
                        "Allocate a dedicated contingency reserve before procurement."
                    ),
                }
            )
        else:
            recommendations.append(
                {
                    'source_type': 'rule_based',
                    'category': 'Budget Alignment',
                    'severity': 'Info',
                    'text': "Predicted total cost aligns within your planned budget envelope.",
                }
            )

    if predicted_cost > 0 and (material_cost / predicted_cost) > 0.52:
        recommendations.append(
            {
                'source_type': 'rule_based',
                'category': 'Material Procurement',
                'severity': 'Warning',
                'text': (
                    "Material expenses represent a dominant share (>52%) of total cost. "
                    "Negotiate bulk procurement rates for cement and TMT steel."
                ),
            }
        )

    if predicted_cost > 0 and (labour_cost / predicted_cost) > 0.35:
        recommendations.append(
            {
                'source_type': 'rule_based',
                'category': 'Workforce Efficiency',
                'severity': 'Info',
                'text': (
                    "Labour share exceeds 35% of total estimate. Optimize crew shift schedules "
                    "and prefabrication to avoid idle labour hours."
                ),
            }
        )

    if num_floors >= 8 and equipment_cost < predicted_cost * 0.05:
        recommendations.append(
            {
                'source_type': 'rule_based',
                'category': 'Vertical Logistics',
                'severity': 'Warning',
                'text': (
                    "High-rise construction (8+ floors) has relatively low equipment allocation. "
                    "Verify tower-crane and hoist rental coverage."
                ),
            }
        )

    return recommendations


def generate_delay_recommendations(inputs: dict, risk_level: str) -> list[dict]:
    recommendations: list[dict] = []

    if inputs.get('material_availability') == 'Low':
        recommendations.append(
            {
                'source_type': 'rule_based',
                'category': 'Supply Chain',
                'severity': 'Critical',
                'text': (
                    "Material availability is Low. Qualify backup suppliers for cement, steel, "
                    "and aggregates immediately and increase on-site safety stock."
                ),
            }
        )

    if inputs.get('labour_availability') == 'Low':
        recommendations.append(
            {
                'source_type': 'rule_based',
                'category': 'Workforce Reallocation',
                'severity': 'Critical',
                'text': (
                    "Labour availability is Low. Reallocate skilled crews to critical-path "
                    "activities or onboard supplementary subcontractor teams."
                ),
            }
        )

    if inputs.get('weather_conditions') == 'Adverse':
        recommendations.append(
            {
                'source_type': 'rule_based',
                'category': 'Weather Mitigation',
                'severity': 'Warning',
                'text': (
                    "Adverse weather risk detected. Reschedule outdoor excavation and concrete "
                    "pours around weather windows and prepare protective curing tarps."
                ),
            }
        )

    completed = float(inputs.get('completed_work_pct', 0))
    planned = float(inputs.get('planned_progress_pct', 0))
    if planned - completed >= 8.0:
        recommendations.append(
            {
                'source_type': 'rule_based',
                'category': 'Schedule Recovery',
                'severity': 'Critical' if planned - completed >= 15.0 else 'Warning',
                'text': (
                    f"Actual progress ({completed:.1f}%) lags planned progress ({planned:.1f}%) by "
                    f"{planned - completed:.1f}%. Prioritize critical-path tasks and review dependencies."
                ),
            }
        )

    if inputs.get('previous_delay_info') in ('Minor (<15 days)', 'Major (15+ days)'):
        recommendations.append(
            {
                'source_type': 'rule_based',
                'category': 'Contingency Planning',
                'severity': 'Warning',
                'text': (
                    "Prior delays exist on record. Audit root causes and add milestone buffer "
                    "controls before downstream MEP and finishing trades begin."
                ),
            }
        )

    if not recommendations:
        recommendations.append(
            {
                'source_type': 'rule_based',
                'category': 'Schedule Status',
                'severity': 'Info',
                'text': (
                    f"Project indicators show {risk_level} delay risk under current conditions. "
                    "Continue weekly planned-vs-actual progress checkpoints."
                ),
            }
        )

    return recommendations
