"""Inference and SHAP explainability service for Cost Estimation and Delay Risk models."""
import json
from pathlib import Path
import joblib
import numpy as np
import pandas as pd
import shap

from app.ml.train_cost_model import CATEGORICAL_COLS as COST_CAT_COLS
from app.ml.train_cost_model import FEATURE_COLS as COST_FEATURES
from app.ml.train_cost_model import NUMERIC_COLS as COST_NUM_COLS
from app.ml.train_delay_model import CATEGORICAL_COLS as DELAY_CAT_COLS
from app.ml.train_delay_model import FEATURE_COLS as DELAY_FEATURES
from app.ml.train_delay_model import NUMERIC_COLS as DELAY_NUM_COLS
from app.ml.train_delay_model import RISK_LABELS

DEFAULT_MODEL_DIR = Path(__file__).resolve().parents[2] / 'trained_models'


class ModelNotTrainedError(RuntimeError):
    """Raised when trained ML artifacts are missing on disk."""


def _load_json(path: Path) -> dict | None:
    if not path.exists():
        return None
    with open(path, 'r', encoding='utf-8') as f:
        return json.load(f)


def _group_feature_name(encoded_name: str, cat_cols: list[str], num_cols: list[str]) -> str:
    # ColumnTransformer prefixes 'cat__col_val' or 'num__col'
    raw = encoded_name.split('__', 1)[-1]
    for col in cat_cols:
        if raw.startswith(f'{col}_'):
            return col
    for col in num_cols:
        if raw == col:
            return col
    return raw


def _extract_shap_values_1d(explainer, x_transformed: np.ndarray, target_class_idx: int | None = None) -> np.ndarray:
    shap_out = explainer.shap_values(x_transformed)
    if isinstance(shap_out, list):
        idx = target_class_idx if target_class_idx is not None else min(1, len(shap_out) - 1)
        arr = np.asarray(shap_out[idx])
        return arr[0] if arr.ndim > 1 else arr

    arr = np.asarray(shap_out)
    if arr.ndim == 3:
        idx = target_class_idx if target_class_idx is not None else min(1, arr.shape[2] - 1)
        return arr[0, :, idx]
    if arr.ndim == 2:
        return arr[0]
    return arr


def _compute_grouped_shap(
    pipeline,
    input_df: pd.DataFrame,
    raw_inputs: dict,
    cat_cols: list[str],
    num_cols: list[str],
    target_class_idx: int | None = None,
) -> list[dict]:
    preprocessor = pipeline.named_steps['preprocessor']
    estimator = pipeline.named_steps['model']
    x_transformed = preprocessor.transform(input_df)
    feature_names = list(preprocessor.get_feature_names_out())

    explainer = shap.TreeExplainer(estimator)
    vec = _extract_shap_values_1d(explainer, x_transformed, target_class_idx=target_class_idx)

    grouped: dict[str, float] = {}
    for enc_name, val in zip(feature_names, vec):
        orig = _group_feature_name(enc_name, cat_cols, num_cols)
        grouped[orig] = grouped.get(orig, 0.0) + float(val)

    items = []
    for feat, contrib in grouped.items():
        items.append(
            {
                'feature_name': feat,
                'feature_label': feat.replace('_', ' ').title(),
                'feature_value': str(raw_inputs.get(feat, '')),
                'shap_value': round(contrib, 4),
                'impact_direction': 'positive' if contrib >= 0 else 'negative',
            }
        )

    items.sort(key=lambda item: abs(item['shap_value']), reverse=True)
    return items


def get_model_metrics(model_dir: Path | str | None = None) -> dict:
    base = Path(model_dir) if model_dir else DEFAULT_MODEL_DIR
    cost_metrics = _load_json(base / 'cost_metrics.json')
    delay_metrics = _load_json(base / 'delay_metrics.json')
    return {
        'models_trained': bool(cost_metrics and delay_metrics),
        'cost_evaluation': cost_metrics,
        'delay_evaluation': delay_metrics,
    }


def predict_construction_cost(inputs: dict, model_dir: Path | str | None = None) -> dict:
    base = Path(model_dir) if model_dir else DEFAULT_MODEL_DIR
    rf_path = base / 'cost_rf_pipeline.joblib'
    xgb_path = base / 'cost_xgb_pipeline.joblib'
    lr_path = base / 'cost_lr_pipeline.joblib'

    if not (rf_path.exists() and xgb_path.exists() and lr_path.exists()):
        raise ModelNotTrainedError(
            'Cost estimation ML models are not trained yet. Run app.ml.train_cost_model first.'
        )

    rf_pipe = joblib.load(rf_path)
    xgb_pipe = joblib.load(xgb_path)
    lr_pipe = joblib.load(lr_path)

    row = {col: inputs[col] for col in COST_FEATURES}
    input_df = pd.DataFrame([row])

    pred_rf = round(float(rf_pipe.predict(input_df)[0]), 2)
    pred_xgb = round(float(xgb_pipe.predict(input_df)[0]), 2)
    pred_lr = round(float(lr_pipe.predict(input_df)[0]), 2)

    # Primary prediction uses XGBoost Regressor (ensemble average also available)
    predicted_cost = pred_xgb

    shap_model_used = 'XGBoost Regressor'
    try:
        shap_items = _compute_grouped_shap(
            xgb_pipe, input_df, row, COST_CAT_COLS, COST_NUM_COLS
        )
    except Exception:
        shap_model_used = 'Random Forest Regressor'
        shap_items = _compute_grouped_shap(
            rf_pipe, input_df, row, COST_CAT_COLS, COST_NUM_COLS
        )

    metrics = _load_json(base / 'cost_metrics.json')
    return {
        'primary_model': 'XGBoost Regressor',
        'predicted_total_cost': predicted_cost,
        'model_predictions': {
            'Linear Regression': pred_lr,
            'Random Forest Regressor': pred_rf,
            'XGBoost Regressor': pred_xgb,
        },
        'shap_explainer_model': shap_model_used,
        'shap_contributions': shap_items,
        'evaluation_metrics': metrics.get('metrics') if metrics else None,
    }


def predict_delay_risk(inputs: dict, model_dir: Path | str | None = None) -> dict:
    base = Path(model_dir) if model_dir else DEFAULT_MODEL_DIR
    lr_path = base / 'delay_lr_pipeline.joblib'
    rf_path = base / 'delay_rf_pipeline.joblib'
    xgb_path = base / 'delay_xgb_pipeline.joblib'
    dur_path = base / 'delay_duration_regressor.joblib'

    if not (lr_path.exists() and rf_path.exists() and xgb_path.exists()):
        raise ModelNotTrainedError(
            'Delay prediction ML models are not trained yet. Run app.ml.train_delay_model first.'
        )

    lr_pipe = joblib.load(lr_path)
    rf_pipe = joblib.load(rf_path)
    xgb_pipe = joblib.load(xgb_path)

    row = {col: inputs[col] for col in DELAY_FEATURES}
    input_df = pd.DataFrame([row])

    def _summarize_clf(pipe):
        probs = pipe.predict_proba(input_df)[0]
        cls_idx = int(np.argmax(probs))
        # Delay probability = P(Medium) + P(High)
        delay_prob = float(probs[1] + probs[2]) if len(probs) >= 3 else float(probs[-1])
        return {
            'risk_level': RISK_LABELS.get(cls_idx, 'Medium'),
            'class_index': cls_idx,
            'delay_probability': round(delay_prob, 4),
            'class_probabilities': {
                'Low': round(float(probs[0]), 4),
                'Medium': round(float(probs[1]), 4),
                'High': round(float(probs[2]), 4),
            },
        }

    lr_out = _summarize_clf(lr_pipe)
    rf_out = _summarize_clf(rf_pipe)
    xgb_out = _summarize_clf(xgb_pipe)

    primary_out = xgb_out
    target_idx = primary_out['class_index']

    shap_model_used = 'XGBoost Classifier'
    try:
        shap_items = _compute_grouped_shap(
            xgb_pipe,
            input_df,
            row,
            DELAY_CAT_COLS,
            DELAY_NUM_COLS,
            target_class_idx=target_idx,
        )
    except Exception:
        shap_model_used = 'Random Forest Classifier'
        shap_items = _compute_grouped_shap(
            rf_pipe,
            input_df,
            row,
            DELAY_CAT_COLS,
            DELAY_NUM_COLS,
            target_class_idx=target_idx,
        )

    est_delay_days = None
    if dur_path.exists():
        dur_pipe = joblib.load(dur_path)
        est_delay_days = max(0.0, round(float(dur_pipe.predict(input_df)[0]), 1))

    metrics = _load_json(base / 'delay_metrics.json')
    return {
        'primary_model': 'XGBoost Classifier',
        'delay_risk_level': primary_out['risk_level'],
        'delay_probability': primary_out['delay_probability'],
        'class_probabilities': primary_out['class_probabilities'],
        'estimated_additional_delay_days': est_delay_days,
        'classifier_comparison': {
            'Logistic Regression': lr_out,
            'Random Forest Classifier': rf_out,
            'XGBoost Classifier': xgb_out,
        },
        'shap_explainer_model': shap_model_used,
        'shap_contributions': shap_items,
        'evaluation_metrics': metrics.get('metrics') if metrics else None,
        'duration_model_metrics': metrics.get('delay_duration_regressor') if metrics else None,
    }
