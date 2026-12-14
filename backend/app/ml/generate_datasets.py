"""Generate domain-modeled benchmark datasets for Cost Estimation and Delay Risk ML training."""
from pathlib import Path
import numpy as np
import pandas as pd

DATASETS_DIR = Path(__file__).resolve().parents[2] / 'datasets'

PROJECT_TYPES = ['Residential', 'Commercial', 'Industrial', 'Mixed-Use', 'Infrastructure']
LOCATIONS = ['Metro Tier-1', 'Urban Tier-2', 'Semi-Urban Tier-3']
AVAILABILITY_LEVELS = ['High', 'Moderate', 'Low']
WEATHER_LEVELS = ['Favorable', 'Moderate', 'Adverse']
STATUS_LEVELS = ['Planned', 'In Progress', 'Delayed', 'On Hold']
PREV_DELAY_LEVELS = ['None', 'Minor (<15 days)', 'Major (15+ days)']


def generate_cost_dataset(n_samples: int = 1600, seed: int = 42) -> pd.DataFrame:
    rng = np.random.default_rng(seed)

    project_types = rng.choice(PROJECT_TYPES, size=n_samples, p=[0.32, 0.26, 0.16, 0.16, 0.10])
    locations = rng.choice(LOCATIONS, size=n_samples, p=[0.42, 0.36, 0.22])

    type_area_scale = {
        'Residential': (1400, 22000),
        'Commercial': (4500, 60000),
        'Industrial': (8000, 85000),
        'Mixed-Use': (7500, 75000),
        'Infrastructure': (10000, 95000),
    }

    built_up_area = np.array(
        [rng.uniform(*type_area_scale[t]) for t in project_types]
    ).round(0)
    num_floors = np.array(
        [
            int(rng.integers(1, 5))
            if t == 'Industrial'
            else int(rng.integers(1, 18))
            for t in project_types
        ]
    )

    # Realistic construction BOQ quantities derived from built-up area + floors
    cement_qty = (built_up_area * rng.uniform(0.36, 0.48, n_samples) * (1 + 0.015 * num_floors)).round(1)
    steel_qty = (built_up_area * rng.uniform(0.0035, 0.0052, n_samples) * (1 + 0.025 * num_floors)).round(2)
    sand_qty = (built_up_area * rng.uniform(0.045, 0.068, n_samples)).round(1)
    brick_qty = (built_up_area * rng.uniform(8.5, 13.5, n_samples)).round(0)

    labour_count = np.maximum(
        8,
        (built_up_area / rng.uniform(360, 560, n_samples) + num_floors * rng.uniform(1.2, 2.5, n_samples)).round(0),
    ).astype(int)

    loc_factor = np.array(
        [1.22 if loc == 'Metro Tier-1' else 1.06 if loc == 'Urban Tier-2' else 0.92 for loc in locations]
    )
    type_cost_mult = np.array(
        [
            1.00
            if t == 'Residential'
            else 1.18
            if t == 'Commercial'
            else 1.10
            if t == 'Industrial'
            else 1.24
            if t == 'Mixed-Use'
            else 1.32
            for t in project_types
        ]
    )

    # Unit costs with realistic regional variation
    material_cost = (
        (
            cement_qty * rng.uniform(370, 440, n_samples)
            + steel_qty * rng.uniform(58000, 68000, n_samples)
            + sand_qty * rng.uniform(1400, 1950, n_samples)
            + (brick_qty / 1000.0) * rng.uniform(6200, 8200, n_samples)
        )
        * loc_factor
        * 0.55
        + built_up_area * rng.uniform(420, 610, n_samples) * type_cost_mult
    ).round(2)

    duration_months = np.maximum(4, (built_up_area / 2600.0 + num_floors * 0.75) * rng.uniform(0.85, 1.25, n_samples))
    labour_cost = (
        labour_count * duration_months * rng.uniform(14500, 21000, n_samples) * loc_factor
    ).round(2)

    equipment_cost = (
        built_up_area * rng.uniform(110, 210, n_samples) * (1 + 0.04 * num_floors) * type_cost_mult
    ).round(2)

    other_expenses = (
        (material_cost + labour_cost + equipment_cost) * rng.uniform(0.06, 0.14, n_samples)
    ).round(2)

    # Nonlinear structural complexity, floor-height crane premium & market noise
    floor_complexity_premium = 1.0 + 0.014 * np.maximum(0, num_floors - 4) ** 1.15
    interaction_overhead = 0.000012 * built_up_area * np.log1p(labour_count)
    noise = rng.normal(1.0, 0.035, n_samples)

    actual_total_cost = (
        (material_cost + labour_cost + equipment_cost + other_expenses)
        * floor_complexity_premium
        * (1.0 + np.clip(interaction_overhead, 0.0, 0.18))
        * noise
    ).round(2)

    return pd.DataFrame(
        {
            'project_type': project_types,
            'location': locations,
            'built_up_area': built_up_area,
            'num_floors': num_floors,
            'cement_qty': cement_qty,
            'steel_qty': steel_qty,
            'sand_qty': sand_qty,
            'brick_qty': brick_qty,
            'labour_count': labour_count,
            'labour_cost': labour_cost,
            'material_cost': material_cost,
            'equipment_cost': equipment_cost,
            'other_expenses': other_expenses,
            'actual_total_cost': actual_total_cost,
        }
    )


def generate_delay_dataset(n_samples: int = 1600, seed: int = 108) -> pd.DataFrame:
    rng = np.random.default_rng(seed)

    project_types = rng.choice(PROJECT_TYPES, size=n_samples, p=[0.30, 0.25, 0.18, 0.17, 0.10])
    project_size = rng.uniform(2200, 85000, size=n_samples).round(0)
    project_duration = np.maximum(
        90, (project_size / rng.uniform(55, 115, n_samples) + rng.integers(30, 140, n_samples))
    ).round(0).astype(int)
    num_workers = np.maximum(
        10, (project_size / rng.uniform(420, 880, n_samples)).round(0)
    ).astype(int)

    weather_conditions = rng.choice(WEATHER_LEVELS, size=n_samples, p=[0.45, 0.35, 0.20])
    material_availability = rng.choice(AVAILABILITY_LEVELS, size=n_samples, p=[0.45, 0.37, 0.18])
    labour_availability = rng.choice(AVAILABILITY_LEVELS, size=n_samples, p=[0.46, 0.36, 0.18])
    current_status = rng.choice(STATUS_LEVELS, size=n_samples, p=[0.18, 0.52, 0.20, 0.10])
    previous_delay_info = rng.choice(PREV_DELAY_LEVELS, size=n_samples, p=[0.54, 0.28, 0.18])

    planned_progress_pct = rng.uniform(15, 95, size=n_samples).round(1)
    slip_bias = rng.normal(4.0, 11.5, size=n_samples)
    completed_work_pct = np.clip(planned_progress_pct - slip_bias, 0.0, 100.0).round(1)

    # Risk score driven by schedule lag, resource shortages, weather, and previous delays
    progress_gap = np.maximum(0.0, planned_progress_pct - completed_work_pct)
    worker_density = project_size / np.maximum(1, num_workers)

    weather_score = np.array([0.0 if w == 'Favorable' else 1.2 if w == 'Moderate' else 2.8 for w in weather_conditions])
    mat_score = np.array([0.0 if m == 'High' else 1.1 if m == 'Moderate' else 2.7 for m in material_availability])
    lab_score = np.array([0.0 if l == 'High' else 1.1 if l == 'Moderate' else 2.6 for l in labour_availability])
    status_score = np.array(
        [0.0 if s == 'Planned' else 0.4 if s == 'In Progress' else 2.4 if s == 'Delayed' else 1.8 for s in current_status]
    )
    prev_score = np.array(
        [0.0 if p == 'None' else 1.4 if p == 'Minor (<15 days)' else 3.0 for p in previous_delay_info]
    )

    risk_signal = (
        0.16 * progress_gap
        + weather_score
        + mat_score
        + lab_score
        + status_score
        + prev_score
        + 0.0018 * np.maximum(0.0, worker_density - 600.0)
        + rng.normal(0.0, 0.9, size=n_samples)
    )

    # 0 = Low, 1 = Medium, 2 = High
    delay_risk_label = np.where(risk_signal < 4.4, 0, np.where(risk_signal < 8.4, 1, 2))

    # Separate continuous delay duration target (days)
    raw_delay_days = (
        np.maximum(0.0, (risk_signal - 2.4)) * rng.uniform(4.2, 6.8, size=n_samples)
        + progress_gap * 0.65
        + rng.normal(0.0, 3.0, size=n_samples)
    )
    additional_delay_days = np.where(
        delay_risk_label == 0,
        np.clip(raw_delay_days * 0.25, 0.0, 6.0),
        np.clip(raw_delay_days, 4.0, 140.0),
    ).round(1)

    return pd.DataFrame(
        {
            'project_type': project_types,
            'project_size': project_size,
            'project_duration': project_duration,
            'num_workers': num_workers,
            'weather_conditions': weather_conditions,
            'material_availability': material_availability,
            'labour_availability': labour_availability,
            'completed_work_pct': completed_work_pct,
            'planned_progress_pct': planned_progress_pct,
            'current_status': current_status,
            'previous_delay_info': previous_delay_info,
            'delay_risk_label': delay_risk_label,
            'additional_delay_days': additional_delay_days,
        }
    )


def main() -> None:
    DATASETS_DIR.mkdir(parents=True, exist_ok=True)
    cost_df = generate_cost_dataset()
    delay_df = generate_delay_dataset()

    cost_path = DATASETS_DIR / 'construction_cost_dataset.csv'
    delay_path = DATASETS_DIR / 'construction_delay_dataset.csv'
    cost_df.to_csv(cost_path, index=False)
    delay_df.to_csv(delay_path, index=False)

    print(f'Generated {len(cost_df)} rows -> {cost_path}')
    print(f'Generated {len(delay_df)} rows -> {delay_path}')


if __name__ == '__main__':
    main()
