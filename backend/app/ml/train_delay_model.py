"""Train and evaluate Delay Risk classifiers and Delay Duration regressor."""
import json
from pathlib import Path
import joblib
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    f1_score,
    mean_absolute_error,
    precision_score,
    recall_score,
    roc_auc_score,
    root_mean_squared_error,
)
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from xgboost import XGBClassifier, XGBRegressor

BACKEND_DIR = Path(__file__).resolve().parents[2]
DATASET_PATH = BACKEND_DIR / 'datasets' / 'construction_delay_dataset.csv'
MODEL_DIR = BACKEND_DIR / 'trained_models'

CATEGORICAL_COLS = [
    'project_type',
    'weather_conditions',
    'material_availability',
    'labour_availability',
    'current_status',
    'previous_delay_info',
]
NUMERIC_COLS = [
    'project_size',
    'project_duration',
    'num_workers',
    'completed_work_pct',
    'planned_progress_pct',
]
FEATURE_COLS = CATEGORICAL_COLS + NUMERIC_COLS
RISK_LABELS = {0: 'Low', 1: 'Medium', 2: 'High'}


def build_preprocessor() -> ColumnTransformer:
    return ColumnTransformer(
        transformers=[
            ('cat', OneHotEncoder(handle_unknown='ignore', sparse_output=False), CATEGORICAL_COLS),
            ('num', StandardScaler(), NUMERIC_COLS),
        ],
        remainder='drop',
    )


def evaluate_classifier(y_true, y_pred, y_proba) -> dict:
    return {
        'Accuracy': round(float(accuracy_score(y_true, y_pred)), 4),
        'Precision': round(float(precision_score(y_true, y_pred, average='weighted', zero_division=0)), 4),
        'Recall': round(float(recall_score(y_true, y_pred, average='weighted', zero_division=0)), 4),
        'F1_Score': round(float(f1_score(y_true, y_pred, average='weighted', zero_division=0)), 4),
        'ROC_AUC': round(float(roc_auc_score(y_true, y_proba, multi_class='ovr', average='weighted')), 4),
    }


def train_and_save() -> dict:
    if not DATASET_PATH.exists():
        raise FileNotFoundError(f'Dataset not found at {DATASET_PATH}')

    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    df = pd.read_csv(DATASET_PATH)

    X = df[FEATURE_COLS]
    y_cls = df['delay_risk_label']
    y_dur = df['additional_delay_days']

    X_train, X_test, y_cls_train, y_cls_test, y_dur_train, y_dur_test = train_test_split(
        X, y_cls, y_dur, test_size=0.2, random_state=42, stratify=y_cls
    )

    classifiers = {
        'Logistic Regression': Pipeline(
            [
                ('preprocessor', build_preprocessor()),
                ('model', LogisticRegression(max_iter=1500, random_state=42)),
            ]
        ),
        'Random Forest Classifier': Pipeline(
            [
                ('preprocessor', build_preprocessor()),
                (
                    'model',
                    RandomForestClassifier(
                        n_estimators=200, max_depth=12, random_state=42, n_jobs=-1
                    ),
                ),
            ]
        ),
        'XGBoost Classifier': Pipeline(
            [
                ('preprocessor', build_preprocessor()),
                (
                    'model',
                    XGBClassifier(
                        n_estimators=220,
                        learning_rate=0.06,
                        max_depth=5,
                        subsample=0.85,
                        colsample_bytree=0.85,
                        eval_metric='mlogloss',
                        random_state=42,
                        n_jobs=-1,
                    ),
                ),
            ]
        ),
    }

    filename_map = {
        'Logistic Regression': 'delay_lr_pipeline.joblib',
        'Random Forest Classifier': 'delay_rf_pipeline.joblib',
        'XGBoost Classifier': 'delay_xgb_pipeline.joblib',
    }

    cls_metrics = {}
    for name, pipeline in classifiers.items():
        pipeline.fit(X_train, y_cls_train)
        preds = pipeline.predict(X_test)
        probas = pipeline.predict_proba(X_test)
        cls_metrics[name] = evaluate_classifier(y_cls_test, preds, probas)
        joblib.dump(pipeline, MODEL_DIR / filename_map[name])

    # Separate delay-duration regression model
    duration_pipeline = Pipeline(
        [
            ('preprocessor', build_preprocessor()),
            (
                'model',
                XGBRegressor(
                    n_estimators=200,
                    learning_rate=0.06,
                    max_depth=5,
                    subsample=0.85,
                    random_state=42,
                    n_jobs=-1,
                ),
            ),
        ]
    )
    duration_pipeline.fit(X_train, y_dur_train)
    dur_preds = duration_pipeline.predict(X_test)
    joblib.dump(duration_pipeline, MODEL_DIR / 'delay_duration_regressor.joblib')

    best_clf = max(cls_metrics, key=lambda k: cls_metrics[k]['F1_Score'])
    report = {
        'task': 'delay_risk_classification',
        'dataset_rows': int(len(df)),
        'train_rows': int(len(X_train)),
        'test_rows': int(len(X_test)),
        'primary_classifier': best_clf,
        'metrics': cls_metrics,
        'delay_duration_regressor': {
            'model': 'XGBoost Regressor (Separate Duration Task)',
            'MAE_days': round(float(mean_absolute_error(y_dur_test, dur_preds)), 2),
            'RMSE_days': round(float(root_mean_squared_error(y_dur_test, dur_preds)), 2),
        },
    }

    with open(MODEL_DIR / 'delay_metrics.json', 'w', encoding='utf-8') as f:
        json.dump(report, f, indent=2)

    print('Delay risk classifiers and duration regressor trained:')
    print(json.dumps(report, indent=2))
    return report


if __name__ == '__main__':
    train_and_save()
