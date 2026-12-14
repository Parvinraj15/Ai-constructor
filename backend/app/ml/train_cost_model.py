"""Train and evaluate Cost Estimation regression models (Linear, Random Forest, XGBoost)."""
import json
from pathlib import Path
import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestRegressor
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_absolute_percentage_error, r2_score, root_mean_squared_error
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from xgboost import XGBRegressor

BACKEND_DIR = Path(__file__).resolve().parents[2]
DATASET_PATH = BACKEND_DIR / 'datasets' / 'construction_cost_dataset.csv'
MODEL_DIR = BACKEND_DIR / 'trained_models'

CATEGORICAL_COLS = ['project_type', 'location']
NUMERIC_COLS = [
    'built_up_area',
    'num_floors',
    'cement_qty',
    'steel_qty',
    'sand_qty',
    'brick_qty',
    'labour_count',
    'labour_cost',
    'material_cost',
    'equipment_cost',
    'other_expenses',
]
FEATURE_COLS = CATEGORICAL_COLS + NUMERIC_COLS


def build_preprocessor() -> ColumnTransformer:
    return ColumnTransformer(
        transformers=[
            ('cat', OneHotEncoder(handle_unknown='ignore', sparse_output=False), CATEGORICAL_COLS),
            ('num', StandardScaler(), NUMERIC_COLS),
        ],
        remainder='drop',
    )


def evaluate_regressor(y_true, y_pred) -> dict:
    return {
        'MAE': round(float(mean_absolute_error(y_true, y_pred)), 2),
        'RMSE': round(float(root_mean_squared_error(y_true, y_pred)), 2),
        'MAPE': round(float(mean_absolute_percentage_error(y_true, y_pred) * 100.0), 2),
        'R2': round(float(r2_score(y_true, y_pred)), 4),
    }


def train_and_save() -> dict:
    if not DATASET_PATH.exists():
        raise FileNotFoundError(f'Dataset not found at {DATASET_PATH}')

    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    df = pd.read_csv(DATASET_PATH)

    X = df[FEATURE_COLS]
    y = df['actual_total_cost']
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    models = {
        'Linear Regression': Pipeline(
            [('preprocessor', build_preprocessor()), ('model', LinearRegression())]
        ),
        'Random Forest Regressor': Pipeline(
            [
                ('preprocessor', build_preprocessor()),
                (
                    'model',
                    RandomForestRegressor(
                        n_estimators=180, max_depth=14, random_state=42, n_jobs=-1
                    ),
                ),
            ]
        ),
        'XGBoost Regressor': Pipeline(
            [
                ('preprocessor', build_preprocessor()),
                (
                    'model',
                    XGBRegressor(
                        n_estimators=220,
                        learning_rate=0.06,
                        max_depth=5,
                        subsample=0.85,
                        colsample_bytree=0.85,
                        random_state=42,
                        n_jobs=-1,
                    ),
                ),
            ]
        ),
    }

    filename_map = {
        'Linear Regression': 'cost_lr_pipeline.joblib',
        'Random Forest Regressor': 'cost_rf_pipeline.joblib',
        'XGBoost Regressor': 'cost_xgb_pipeline.joblib',
    }

    metrics_summary = {}
    for name, pipeline in models.items():
        pipeline.fit(X_train, y_train)
        preds = pipeline.predict(X_test)
        metrics_summary[name] = evaluate_regressor(y_test, preds)
        joblib.dump(pipeline, MODEL_DIR / filename_map[name])

    best_model = max(metrics_summary, key=lambda k: metrics_summary[k]['R2'])
    report = {
        'task': 'cost_estimation_regression',
        'dataset_rows': int(len(df)),
        'train_rows': int(len(X_train)),
        'test_rows': int(len(X_test)),
        'primary_model': best_model,
        'metrics': metrics_summary,
    }

    with open(MODEL_DIR / 'cost_metrics.json', 'w', encoding='utf-8') as f:
        json.dump(report, f, indent=2)

    print('Cost estimation models trained and evaluated:')
    print(json.dumps(report, indent=2))
    return report


if __name__ == '__main__':
    train_and_save()
