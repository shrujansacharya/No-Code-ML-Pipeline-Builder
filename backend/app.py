from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import numpy as np
from sklearn.preprocessing import StandardScaler, MinMaxScaler
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression, LinearRegression
from sklearn.tree import DecisionTreeClassifier, DecisionTreeRegressor
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    mean_squared_error,
    r2_score
)
import io
import json
import traceback
import os

app = Flask(__name__)

# =========================================================
# 🌐 CORS (Works for Local + Render Production)
# =========================================================
CORS(app)

# =========================================================
# 🔒 GLOBAL TARGET VALIDATION (FOR ALL DATASETS)
# =========================================================
def validate_target_column(df, target_column, model_type):
    y = df[target_column]

    unique_values = y.nunique()
    total_rows = len(y)
    unique_ratio = unique_values / total_rows

    HIGH_CARDINALITY_THRESHOLD = 20
    UNIQUE_RATIO_THRESHOLD = 0.5  # >50% unique → likely ID

    # Object/string with too many unique values → ID-like
    if y.dtype == "object" and unique_values > HIGH_CARDINALITY_THRESHOLD:
        raise ValueError(
            f"Invalid target '{target_column}'. "
            f"It has {unique_values} unique values and looks like an identifier."
        )

    # Mostly unique values → ID-like (even numeric)
    if unique_ratio > UNIQUE_RATIO_THRESHOLD:
        raise ValueError(
            f"Invalid target '{target_column}'. "
            f"More than {int(unique_ratio * 100)}% of values are unique."
        )

    # Logistic Regression requires classification labels
    if model_type == "logistic_regression":
        if not (y.dtype in ["int64", "object"] and unique_values <= HIGH_CARDINALITY_THRESHOLD):
            raise ValueError(
                f"Logistic Regression requires a categorical target with few classes."
            )

    # Regression models require numeric target
    if model_type == "linear_regression" and y.dtype == "object":
        raise ValueError(
            f"Regression models require a numeric target column."
        )

# =========================================================
# 🩺 HEALTH CHECK
# =========================================================
@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'healthy'}), 200

# =========================================================
# 📤 UPLOAD DATASET
# =========================================================
@app.route('/upload-dataset', methods=['POST'])
def upload_dataset():
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'No file provided'}), 400

        file = request.files['file']
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400

        filename = file.filename.lower()
        if not (filename.endswith('.csv') or filename.endswith('.xlsx') or filename.endswith('.xls')):
            return jsonify({'error': 'Only CSV and Excel files are supported'}), 400

        if filename.endswith('.csv'):
            df = pd.read_csv(io.BytesIO(file.read()))
        else:
            df = pd.read_excel(io.BytesIO(file.read()))

        column_info = []
        for col in df.columns:
            dtype = str(df[col].dtype)
            col_type = 'numeric' if dtype in ['int64', 'float64'] else 'categorical'
            column_info.append({
                'name': col,
                'type': col_type,
                'dtype': dtype,
                'unique_values': int(df[col].nunique())
            })

        preview_data = df.head(5).fillna('').to_dict('records')
        dataset_json = df.to_json(orient='records')

        return jsonify({
            'success': True,
            'rows': len(df),
            'columns': len(df.columns),
            'column_info': column_info,
            'preview': preview_data,
            'dataset': dataset_json
        }), 200

    except Exception as e:
        return jsonify({
            'error': f'Error processing file: {str(e)}',
            'traceback': traceback.format_exc()
        }), 500

# =========================================================
# 🚀 TRAIN MODEL
# =========================================================
@app.route('/train-model', methods=['POST'])
def train_model():
    try:
        data = request.json

        dataset_json = data.get('dataset')
        target_column = data.get('target_column')
        preprocessing = data.get('preprocessing', {})
        train_split = data.get('train_split', 0.8)
        model_type = data.get('model_type')

        if not dataset_json or not target_column or not model_type:
            return jsonify({'error': 'Missing required parameters'}), 400

        df = pd.DataFrame(json.loads(dataset_json))

        if target_column not in df.columns:
            return jsonify({'error': f'Target column "{target_column}" not found'}), 400

        y = df[target_column]

        # 🔒 VALIDATE TARGET
        try:
            validate_target_column(df, target_column, model_type)
        except ValueError as ve:
            return jsonify({
                'error': str(ve),
                'hint': 'Choose a target with few unique values (not IDs).'
            }), 400

        is_classification = y.dtype in ['int64', 'object'] and y.nunique() <= 20

        # Prepare features
        X = df.drop(columns=[target_column])
        numeric_columns = X.select_dtypes(include=[np.number]).columns.tolist()
        X = X[numeric_columns]

        if X.shape[1] == 0:
            return jsonify({'error': 'No numeric features available'}), 400

        X = X.fillna(X.mean())

        # Preprocessing
        if preprocessing.get('standardization'):
            X = pd.DataFrame(StandardScaler().fit_transform(X), columns=X.columns)
        elif preprocessing.get('normalization'):
            X = pd.DataFrame(MinMaxScaler().fit_transform(X), columns=X.columns)

        X_train, X_test, y_train, y_test = train_test_split(
            X, y, train_size=train_split, random_state=42
        )

        # Model selection
        if is_classification:
            model = LogisticRegression(max_iter=1000) if model_type == 'logistic_regression' \
                else DecisionTreeClassifier(random_state=42)
        else:
            model = LinearRegression() if model_type == 'logistic_regression' \
                else DecisionTreeRegressor(random_state=42)

        model.fit(X_train, y_train)
        y_pred = model.predict(X_test)

        if is_classification:
            return jsonify({
                'success': True,
                'task_type': 'classification',
                'accuracy': float(accuracy_score(y_test, y_pred)),
                'confusion_matrix': confusion_matrix(y_test, y_pred).tolist(),
                'classification_report': classification_report(
                    y_test, y_pred, output_dict=True, zero_division=0
                )
            }), 200
        else:
            return jsonify({
                'success': True,
                'task_type': 'regression',
                'mse': float(mean_squared_error(y_test, y_pred)),
                'r2_score': float(r2_score(y_test, y_pred))
            }), 200

    except Exception as e:
        traceback.print_exc()
        return jsonify({
            'error': f'Error training model: {str(e)}',
            'traceback': traceback.format_exc()
        }), 500

# =========================================================
# ▶️ RUN SERVER (RENDER COMPATIBLE)
# =========================================================
if __name__ == "__main__":
    port = int(os.environ.get("PORT", 10000))
    app.run(host="0.0.0.0", port=port)
