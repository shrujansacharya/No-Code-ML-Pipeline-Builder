/*
  # ML Pipeline Builder Database Schema

  ## Overview
  This migration creates the core database structure for the No-Code ML Pipeline Builder application.

  ## Tables Created

  ### 1. pipelines
  Stores each ML pipeline configuration and execution state
  - `id` (uuid, primary key) - Unique identifier for each pipeline
  - `created_at` (timestamptz) - When the pipeline was created
  - `updated_at` (timestamptz) - Last update timestamp
  - `current_step` (text) - Current step in the pipeline workflow
  - `status` (text) - Pipeline status: 'draft', 'running', 'completed', 'failed'
  - `dataset_name` (text) - Name of the uploaded dataset file
  - `dataset_rows` (integer) - Number of rows in the dataset
  - `dataset_columns` (integer) - Number of columns in the dataset
  - `column_info` (jsonb) - Column names and data types
  - `preprocessing_config` (jsonb) - Selected preprocessing options
  - `train_test_split` (decimal) - Train/test split ratio (e.g., 0.8 for 80/20)
  - `selected_model` (text) - Selected ML model type
  - `dataset_preview` (jsonb) - First few rows of data for preview

  ### 2. results
  Stores model training results and metrics
  - `id` (uuid, primary key) - Unique identifier for results
  - `pipeline_id` (uuid, foreign key) - Associated pipeline
  - `accuracy` (decimal) - Model accuracy score
  - `metrics` (jsonb) - Additional metrics and evaluation data
  - `visualization_data` (jsonb) - Data for charts and visualizations
  - `created_at` (timestamptz) - When results were generated

  ## Security
  - RLS enabled on all tables
  - Public access policies for MVP (can be restricted later with auth)

  ## Notes
  - Using JSONB for flexible storage of complex data structures
  - Timestamps use timestamptz for timezone awareness
  - Foreign key constraints ensure referential integrity
*/

-- Create pipelines table
CREATE TABLE IF NOT EXISTS pipelines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  current_step text DEFAULT 'dataset',
  status text DEFAULT 'draft',
  dataset_name text,
  dataset_rows integer,
  dataset_columns integer,
  column_info jsonb DEFAULT '[]'::jsonb,
  preprocessing_config jsonb DEFAULT '{}'::jsonb,
  train_test_split decimal(3,2) DEFAULT 0.80,
  selected_model text,
  dataset_preview jsonb DEFAULT '[]'::jsonb
);

-- Create results table
CREATE TABLE IF NOT EXISTS results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pipeline_id uuid REFERENCES pipelines(id) ON DELETE CASCADE,
  accuracy decimal(5,4),
  metrics jsonb DEFAULT '{}'::jsonb,
  visualization_data jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE pipelines ENABLE ROW LEVEL SECURITY;
ALTER TABLE results ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (MVP - can be restricted later)
CREATE POLICY "Allow public read access to pipelines"
  ON pipelines FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert to pipelines"
  ON pipelines FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update to pipelines"
  ON pipelines FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete from pipelines"
  ON pipelines FOR DELETE
  TO public
  USING (true);

CREATE POLICY "Allow public read access to results"
  ON results FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert to results"
  ON results FOR INSERT
  TO public
  WITH CHECK (true);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_pipelines_created_at ON pipelines(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_results_pipeline_id ON results(pipeline_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for updated_at
CREATE TRIGGER update_pipelines_updated_at
  BEFORE UPDATE ON pipelines
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
