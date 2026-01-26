from flask import Flask, request, jsonify
from flask_cors import CORS, cross_origin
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

        # --- AI INSIGHTS GENERATION ---
        missing_count = df.isnull().sum().to_dict()
        duplicate_count = df.duplicated().sum()
        
        # Determine dataset size health
        size_health = "Tiny" if len(df) < 50 else "Small" if len(df) < 200 else "Good"
        
        insight_messages = []
        if duplicate_count > 0:
            insight_messages.append(f"Found {duplicate_count} duplicate rows. Consider removing them.")
        
        missing_cols = [k for k, v in missing_count.items() if v > 0]
        if missing_cols:
            insight_messages.append(f"Missing values detected in: {', '.join(missing_cols[:3])}{'...' if len(missing_cols)>3 else ''}.")
            
        if len(df) < 50:
            insight_messages.append("Dataset is very small (<50 rows). Models might memorize the data instead of learning.")

        ai_insights = {
            'missing_values': {k: int(v) for k, v in missing_count.items() if v > 0},
            'duplicate_rows': int(duplicate_count),
            'dataset_health': size_health,
            'messages': insight_messages
        }

        return jsonify({
            'success': True,
            'rows': len(df),
            'columns': len(df.columns),
            'column_info': column_info,
            'preview': preview_data,
            'dataset': dataset_json,
            'ai_insights': ai_insights
        }), 200

    except Exception as e:
        return jsonify({
            'error': f'Error processing file: {str(e)}',
            'traceback': traceback.format_exc()
        }), 500

# Helper: Train a single model and return simple metrics
def _train_and_evaluate(X_train, X_test, y_train, y_test, model_type, is_classification):
    # Determine Model
    if is_classification:
        if model_type == 'logistic_regression':
            model = LogisticRegression(max_iter=1000)
            name = "Logistic Regression"
        else:
            model = DecisionTreeClassifier(random_state=42)
            name = "Decision Tree"
    else:
        if model_type == 'linear_regression' or model_type == 'logistic_regression': # mapped fro frontend
            model = LinearRegression()
            name = "Linear Regression"
        else:
            model = DecisionTreeRegressor(random_state=42)
            name = "Decision Tree Regressor"
            
    model.fit(X_train, y_train)
    y_pred = model.predict(X_test)
    
    if is_classification:
        score = float(accuracy_score(y_test, y_pred))
        metric_name = "accuracy"
        pred_series = pd.Series(y_pred)
        dist_dict = pred_series.value_counts().to_dict()
        predictions_distribution = {str(k): int(v) for k, v in dist_dict.items()}
        class_report = classification_report(y_test, y_pred, output_dict=True, zero_division=0)
    else:
        score = float(r2_score(y_test, y_pred))
        metric_name = "r2_score"
        predictions_distribution = {}
        class_report = None
        
    return {
        "name": name,
        "score": score,
        "metric": metric_name,
        "confusion_matrix": confusion_matrix(y_test, y_pred).tolist() if is_classification else None,
        "predictions_distribution": predictions_distribution,
        "classification_report": class_report
    }

@app.route('/compare-models', methods=['POST'])
def compare_models():
    try:
        data = request.json
        dataset_json = data.get('dataset')
        target_column = data.get('target_column')
        preprocessing = data.get('preprocessing', {})
        train_split = data.get('train_split', 0.8)

        # 1. Prepare Data (Same logic as train_model)
        df = pd.DataFrame(json.loads(dataset_json))
        
        y = df[target_column]
        is_classification = y.dtype in ['int64', 'object'] and y.nunique() <= 20
        
        if not is_classification and y.dtype == 'object':
             return jsonify({
                 'error': f"Target '{target_column}' is text/categorical but has {y.nunique()} unique values. This is too many for classification, and Regression requires numbers."
             }), 400
        
        X = df.drop(columns=[target_column])
        numeric_columns = X.select_dtypes(include=[np.number]).columns.tolist()
        
        if not numeric_columns:
             return jsonify({'error': 'No numeric features available'}), 400
             
        X = X[numeric_columns]
        # Coerce to numeric to ensure no hidden strings cause crashes
        for col in X.columns:
            X[col] = pd.to_numeric(X[col], errors='coerce')
        
        X = X.fillna(X.mean())

        if preprocessing.get('standardization'):
            X = pd.DataFrame(StandardScaler().fit_transform(X), columns=X.columns)
        elif preprocessing.get('normalization'):
            X = pd.DataFrame(MinMaxScaler().fit_transform(X), columns=X.columns)

        X_train, X_test, y_train, y_test = train_test_split(X, y, train_size=train_split, random_state=42)

        # 2. Train Both Candidates
        model_a_type = 'logistic_regression'
        model_b_type = 'decision_tree'
        
        result_a = _train_and_evaluate(X_train, X_test, y_train, y_test, model_a_type, is_classification)
        result_b = _train_and_evaluate(X_train, X_test, y_train, y_test, model_b_type, is_classification)
        
        # 3. Compare
        summary = sorted([result_a, result_b], key=lambda x: x['score'], reverse=True)
        winner = summary[0]
        loser = summary[1]
        
        # 4. Reasoning Generation
        diff = (winner['score'] - loser['score'])
        reason = ""
        
        if abs(diff) < 0.02:
            reason = "Both models performed similarly! This means the data pattern is robust and likely easy to capture."
        elif winner['name'].startswith("Decision Tree"):
            reason = f"Decision Tree won by {(diff*100):.1f}%. This suggests your data has complex, non-linear patterns that a simple line/curve couldn't capture."
        else:
            reason = f"{winner['name']} won by {(diff*100):.1f}%. This suggests your data has a clear linear trend, and the simple model generalized better than the complex Tree."

        return jsonify({
            'success': True,
            'task_type': 'classification' if is_classification else 'regression',
            'winner': winner,
            'leaderboard': summary,
            'reasoning': reason,
            'metrics': {
                'train_size': len(X_train),
                'test_size': len(X_test)
            }
        }), 200

    except Exception as e:
        error_msg = traceback.format_exc()
        # Write to log file for debugging
        with open("error_log.txt", "w") as f:
            f.write(error_msg)
        print("ERROR IN COMPARE_MODELS:", error_msg) # Print to stdout as well
        return jsonify({'error': str(e)}), 500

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

        # Metrics & Visualization Data
        train_size = len(X_train)
        test_size = len(X_test)
        feature_count = X.shape[1]
        
        # Predictions distribution
        if is_classification:
            # Convert numpy types to native Python types for JSON serialization
            pred_series = pd.Series(y_pred)
            dist_dict = pred_series.value_counts().to_dict()
            predictions_distribution = {str(k): int(v) for k, v in dist_dict.items()}
        else:
            predictions_distribution = {}

        common_response = {
            'success': True,
            'metrics': {
                'train_size': int(train_size),
                'test_size': int(test_size),
            },
            'visualization_data': {
                'feature_count': int(feature_count),
                'predictions_distribution': predictions_distribution
            }
        }

        if is_classification:
            acc = float(accuracy_score(y_test, y_pred))
            common_response.update({
                'task_type': 'classification',
                'accuracy': acc,
                'confusion_matrix': confusion_matrix(y_test, y_pred).tolist(),
                'classification_report': classification_report(
                    y_test, y_pred, output_dict=True, zero_division=0
                )
            })
            # Add specific metrics for classification
            common_response['metrics']['accuracy'] = acc
        else:
            mse = float(mean_squared_error(y_test, y_pred))
            r2 = float(r2_score(y_test, y_pred))
            common_response.update({
                'task_type': 'regression',
                'mse': mse,
                'r2_score': r2
            })
            # Add specific metrics for regression
            common_response['metrics']['mse'] = mse
            common_response['metrics']['r2_score'] = r2
            
        return jsonify(common_response), 200

    except Exception as e:
        traceback.print_exc()
        return jsonify({
            'error': f'Error training model: {str(e)}',
            'traceback': traceback.format_exc()
        }), 500

# =========================================================
# 💬 DATASET CHATBOT
# =========================================================
# =========================================================
# 💬 DATASET CHATBOT (POWERED BY GEMINI)
# =========================================================
import google.generativeai as genai
from dotenv import load_dotenv

# Load Env from Root
load_dotenv(os.path.join(os.path.dirname(__file__), '..', '.env'))

# Configure Gemini
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
genai.configure(api_key=GEMINI_API_KEY)

@app.route('/chat-dataset', methods=['POST'])
@cross_origin()
def chat_dataset():
    try:
        data = request.json
        message = data.get('message', '').lower()
        dataset_json = data.get('dataset_json')
        dataset_name = data.get('dataset_name', 'Dataset')

        print(f"DEBUG: Received chat request. Message: {message}", flush=True)

        if not dataset_json:
             return jsonify({'response': "Please upload a dataset first so I can analyze it."})
        
        try:
            df = pd.DataFrame(json.loads(dataset_json))
        except:
             return jsonify({'response': "Error: Could not parse dataset."})

        # --- PREPARE CONTEXT FOR GEMINI ---
        # We don't send the full dataset to avoid token limits.
        # We send: metadata, columns, types, statistical summary, and first 10 rows.
        
        buffer = io.StringIO()
        df.info(buf=buffer)
        info_str = buffer.getvalue()
        
        stats = df.describe().to_string()
        head = df.head(10).to_string()
        
        context_prompt = f"""
        You are an expert Data Science Assistant helping a user analyze a dataset named '{dataset_name}'.
        
        ### DATASET CONTEXT:
        - Total Rows: {len(df)}
        - Total Columns: {len(df.columns)}
        - Column Names: {', '.join(df.columns)}
        
        ### PREVIEW (First 10 Rows):
        {head}
        
        ### STATISTICAL SUMMARY:
        {stats}
        
        ### DATA INFO:
        {info_str}
        
        ### USER QUESTION:
        {message}
        
        ### INSTRUCTIONS:
        - Answer the user's question clearly and concisely based ONLY on the data provided above.
        - If the user asks for code, provide Python/Pandas code.
        - If the user asks for insights, provide 2-3 key observations.
        - Format your response in clean Markdown.
        - If the question is unrelated to the data, politely steer them back to the dataset.
        """
        
        try:
            # Use the full model path format
            model = genai.GenerativeModel('models/gemini-2.0-flash')
            response = model.generate_content(context_prompt)
            print(f"DEBUG: Gemini Response: {response.text}", flush=True)
            return jsonify({'response': response.text})
            
        except Exception as api_error:
            error_str = str(api_error)
            with open("chat_error.log", "a") as f:
                f.write(f"PRIMARY API ERROR: {error_str}\n{traceback.format_exc()}\n")
            print(f"DEBUG GEMINI ERROR: {error_str}", flush=True)
            
            # Check if it's a permission/authentication error
            if '403' in error_str or 'PERMISSION_DENIED' in error_str or 'API_KEY' in error_str:
                return jsonify({'response': "⚠️ **AI Assistant Unavailable**\n\nThe chatbot requires a valid Google Gemini API key. Please contact the administrator to configure the API key.\n\nYou can still use all other features of the ML Pipeline Builder!"})
            
            # Fallback: Try without the models/ prefix
            try:
                print("DEBUG: Trying without models/ prefix...", flush=True)
                model = genai.GenerativeModel('gemini-2.0-flash')
                response = model.generate_content(context_prompt)
                print(f"DEBUG: Gemini Response (fallback): {response.text}", flush=True)
                return jsonify({'response': response.text})
            except Exception as fallback_error:
                with open("chat_error.log", "a") as f:
                    f.write(f"FALLBACK API ERROR: {str(fallback_error)}\n{traceback.format_exc()}\n")
                print(f"DEBUG FALLBACK ERROR: {fallback_error}", flush=True)
            
            return jsonify({'response': f"I'm having trouble connecting to my AI brain right now. Please try again in a moment."})

    except Exception as e:
        error_msg = traceback.format_exc()
        with open("chat_error.log", "w") as f:
            f.write(error_msg)
        print("CHAT ERROR:", error_msg, flush=True)
        return jsonify({'response': f"Sorry, I encountered an error analyzing the data. Details: {str(e)}"}), 500

# =========================================================
# ▶️ RUN SERVER (RENDER COMPATIBLE)
# =========================================================
if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port)
