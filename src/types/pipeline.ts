export interface ColumnInfo {
  name: string;
  type: 'numeric' | 'categorical';
  dtype: string;
  unique_values: number;
}

export interface PreprocessingConfig {
  standardization?: boolean;
  normalization?: boolean;
}

export interface Pipeline {
  id?: string;
  created_at?: string;
  updated_at?: string;
  current_step: 'dataset' | 'preprocessing' | 'split' | 'model' | 'results';
  status: 'draft' | 'running' | 'completed' | 'failed';
  dataset_name?: string;
  dataset_rows?: number;
  dataset_columns?: number;
  column_info: ColumnInfo[];
  preprocessing_config: PreprocessingConfig;
  train_test_split: number;
  selected_model?: 'logistic_regression' | 'decision_tree' | 'linear_regression' | 'decision_tree_regressor' | 'auto_compare';
  dataset_preview: any[];
  ai_insights?: {
    missing_values: Record<string, number>;
    duplicate_rows: number;
    dataset_health: string;
    messages: string[];
  };
}

export interface ModelResult {
  id?: string;
  pipeline_id: string;
  task_type: 'classification' | 'regression';
  accuracy?: number; // Only for classification
  mse?: number; // Only for regression
  r2_score?: number; // Only for regression
  leaderboard?: { name: string; score: number; metric: string }[];
  reasoning?: string;
  winner?: { name: string; score: number };
  metrics: {
    classification_report?: any;
    confusion_matrix?: number[][];
    train_size: number;
    test_size: number;
  };
  visualization_data: {
    accuracy?: number;
    mse?: number;
    r2_score?: number;
    class_distribution?: any;
    predictions_distribution?: any;
    feature_count: number;
    leaderboard?: { name: string; score: number; metric: string }[];
    reasoning?: string;
    winner?: { name: string; score: number };
  };
  created_at?: string;
}

export interface StepInfo {
  id: string;
  label: string;
  description: string;
  icon: string;
}
