import { useState, useEffect } from 'react';
import { ArrowRight, Play, Loader2, AlertCircle, Menu, X, Rocket, ArrowLeft } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Pipeline, ModelResult, PreprocessingConfig, ColumnInfo } from '../types/pipeline';
import PipelineFlow from './PipelineFlow';
import ExplanationPanel from './ExplanationPanel';
import DatasetUpload from './steps/DatasetUpload';
import PreprocessingStep from './steps/PreprocessingStep';
import TrainTestSplit from './steps/TrainTestSplit';
import ModelSelection from './steps/ModelSelection';
import ResultsView from './steps/ResultsView';

// NEW: Define props interface for Workspace
interface WorkspaceProps {
  onGoBack: () => void;
}

// Updated component signature to accept onGoBack prop
export default function Workspace({ onGoBack }: WorkspaceProps) {
  const [pipeline, setPipeline] = useState<Pipeline>({
    current_step: 'dataset',
    status: 'draft',
    column_info: [],
    preprocessing_config: {},
    train_test_split: 0.8,
    dataset_preview: [],
  });

  const [result, setResult] = useState<ModelResult | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [datasetJson, setDatasetJson] = useState<string | null>(null);
  const [targetColumn, setTargetColumn] = useState<string | null>(null);
  const [showTargetSelector, setShowTargetSelector] = useState(false);
  // State for toggling ExplanationPanel visibility
  const [isExplanationPanelVisible, setIsExplanationPanelVisible] = useState(true);

  useEffect(() => {
    // Start fresh each time the page loads - don't load previous pipelines
    createNewPipeline();
  }, []);

  const loadOrCreatePipeline = async () => {
    try {
      const { data: pipelines, error: fetchError } = await supabase
        .from('pipelines')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (fetchError) throw fetchError;

      if (pipelines) {
        setPipeline(pipelines as Pipeline);
        if (pipelines.status === 'completed') {
          loadResults(pipelines.id!);
        }
      } else {
        await createNewPipeline();
      }
    } catch (err) {
      console.error('Error loading pipeline:', err);
    }
  };

  const createNewPipeline = async () => {
    try {
      const { data, error: insertError } = await supabase
        .from('pipelines')
        .insert([
          {
            current_step: 'dataset',
            status: 'draft',
            column_info: [],
            preprocessing_config: {},
            train_test_split: 0.8,
            dataset_preview: [],
          },
        ])
        .select()
        .single();

      if (insertError) throw insertError;
      setPipeline(data as Pipeline);
    } catch (err) {
      console.error('Error creating pipeline:', err);
    }
  };

  const loadResults = async (pipelineId: string) => {
    try {
      const { data, error: fetchError } = await supabase
        .from('results')
        .select('*')
        .eq('pipeline_id', pipelineId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (fetchError) throw fetchError;
      if (data) setResult(data as ModelResult);
    } catch (err) {
      console.error('Error loading results:', err);
    }
  };

  const updatePipeline = async (updates: Partial<Pipeline>) => {
    const newPipeline = { ...pipeline, ...updates };
    setPipeline(newPipeline);

    if (pipeline.id) {
      try {
        await supabase.from('pipelines').update(updates).eq('id', pipeline.id);
      } catch (err) {
        console.error('Error updating pipeline:', err);
      }
    }
  };

  const handleDatasetUpload = async (data: {
    dataset_name: string;
    dataset_rows: number;
    dataset_columns: number;
    column_info: ColumnInfo[];
    dataset_preview: any[];
    dataset_json: string;
  }) => {
    setDatasetJson(data.dataset_json);
    await updatePipeline({
      dataset_name: data.dataset_name,
      dataset_rows: data.dataset_rows,
      dataset_columns: data.dataset_columns,
      column_info: data.column_info,
      dataset_preview: data.dataset_preview,
    });
    // Don't show target selector immediately - wait for user to click Next
  };

  const handleDeleteDataset = async () => {
    setDatasetJson(null);
    setTargetColumn(null);
    setShowTargetSelector(false);
    await updatePipeline({
      dataset_name: undefined,
      dataset_rows: undefined,
      dataset_columns: undefined,
      column_info: [],
      dataset_preview: [],
      current_step: 'dataset',
    });
  };

  const handlePreprocessingChange = (config: PreprocessingConfig) => {
    updatePipeline({ preprocessing_config: config });
  };

  const handleSplitChange = (split: number) => {
    updatePipeline({ train_test_split: split });
  };

  const handleModelSelect = (model: 'logistic_regression' | 'decision_tree') => {
    updatePipeline({ selected_model: model });
  };

  const handleStepChange = (step: Pipeline['current_step']) => {
    updatePipeline({ current_step: step });
  };

  const handleNext = () => {
    // If we're on dataset step and have uploaded data but no target selected, show target selector
    if (pipeline.current_step === 'dataset' && pipeline.dataset_name && !targetColumn) {
      setShowTargetSelector(true);
      return;
    }

    const steps: Pipeline['current_step'][] = [
      'dataset',
      'preprocessing',
      'split',
      'model',
      'results',
    ];
    const currentIndex = steps.indexOf(pipeline.current_step);
    if (currentIndex < steps.length - 1) {
      handleStepChange(steps[currentIndex + 1]);
    }
  };

  const canProceed = () => {
    switch (pipeline.current_step) {
      case 'dataset':
        return !!pipeline.dataset_name && !!targetColumn;
      case 'preprocessing':
        return true;
      case 'split':
        return true;
      case 'model':
        return !!pipeline.selected_model;
      case 'results':
        return false;
      default:
        return false;
    }
  };

  const canRunPipeline = () => {
    return (
      pipeline.dataset_name &&
      targetColumn &&
      pipeline.selected_model &&
      !isRunning &&
      pipeline.status !== 'running'
    );
  };

  const handleRunPipeline = async () => {
    if (!canRunPipeline() || !datasetJson || !targetColumn) return;

    setIsRunning(true);
    setError(null);
    await updatePipeline({ status: 'running' });

    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const response = await fetch(`${apiUrl}/train-model`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          dataset: datasetJson,
          target_column: targetColumn,
          preprocessing: pipeline.preprocessing_config,
          train_split: pipeline.train_test_split,
          model_type: pipeline.selected_model,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to train model');
      }

      await updatePipeline({ status: 'completed', current_step: 'results' });

      const { error: resultError } = await supabase.from('results').insert([
        {
          pipeline_id: pipeline.id,
          accuracy: data.accuracy,
          metrics: data.metrics,
          visualization_data: data.visualization_data,
        },
      ]);

      if (resultError) throw resultError;

      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to train model');
      await updatePipeline({ status: 'failed' });
    } finally {
      setIsRunning(false);
    }
  };

  const handleReset = async () => {
    setResult(null);
    setDatasetJson(null);
    setTargetColumn(null);
    setShowTargetSelector(false);
    setError(null);
    await createNewPipeline();
  };

  // UPDATED: Function attached to the back button
  const handleBack = () => {
    // Call the prop function passed from the parent App component
    onGoBack();
  };


  const renderStepContent = () => {
    switch (pipeline.current_step) {
      case 'dataset':
        return (
          <>
            <DatasetUpload pipeline={pipeline} onUploadComplete={handleDatasetUpload} onDelete={handleDeleteDataset} onNext={handleNext} showTargetSelector={showTargetSelector} />
            {showTargetSelector && pipeline.column_info.length > 0 && (
              <div className="mt-6 backdrop-blur-xl bg-white/8 border border-white/15 rounded-xl p-6 shadow-xl">
                <h3 className="font-semibold text-white mb-3 drop-shadow-sm">
                  Select Target Column (What to Predict)
                </h3>
                <p className="text-sm text-gray-300 mb-4 drop-shadow-sm">
                  Choose the column that contains the values you want your model to predict
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {pipeline.column_info.map((col) => {
                    // More accurate target detection logic
                    const totalRows = pipeline.dataset_rows || 0;
                    const isCategorical = col.type === 'categorical' ||
                      (col.dtype === 'int64' && col.unique_values <= Math.min(20, totalRows * 0.3));
                    const isSuitableTarget = isCategorical &&
                      col.unique_values >= 2 &&
                      col.unique_values <= Math.min(20, totalRows * 0.5) &&
                      col.unique_values < totalRows; // Not all unique values

                    return (
                      <button
                        key={col.name}
                        onClick={() => setTargetColumn(col.name)}
                        className={`group p-3 rounded-lg border-2 text-left transition-all duration-200 hover:scale-[1.02] hover:shadow-lg ${
                          targetColumn === col.name
                            ? 'border-cyan-400 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 shadow-cyan-500/30'
                            : isSuitableTarget
                            ? 'border-green-400/50 bg-gradient-to-r from-green-500/10 to-emerald-500/10 hover:border-green-400/70'
                            : 'border-white/10 bg-white/5 hover:border-white/20'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-medium text-white">{col.name}</div>
                            <div className="text-xs text-gray-300">{col.type} • {col.unique_values} unique</div>
                            {isSuitableTarget && (
                              <div className="text-xs text-green-300 font-medium mt-1">
                                ✓ Excellent target class ({col.unique_values} classes)
                              </div>
                            )}
                            {!isSuitableTarget && col.type === 'categorical' && (
                              <div className="text-xs text-orange-300 mt-1">
                                ⚠️ Too many classes ({col.unique_values})
                              </div>
                            )}
                          </div>
                          {isSuitableTarget && (
                            <div className="text-green-300 text-sm">🎯</div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
                {targetColumn && (
                  <div className="mt-4 p-3 bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-400/20 rounded-lg">
                    <p className="text-sm text-green-200">
                      <strong>Target:</strong> {targetColumn}
                    </p>
                  </div>
                )}
                <div className="mt-4 p-3 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border border-blue-400/20 rounded-lg">
                  <p className="text-sm text-cyan-200">
                    <strong>💡 Tip:</strong> Look for columns marked with 🎯 - these are suitable as target variables for machine learning (categorical with 2-20 unique classes).
                  </p>
                </div>
              </div>
            )}
          </>
        );
      case 'preprocessing':
        return (
          <PreprocessingStep pipeline={pipeline} onConfigChange={handlePreprocessingChange} />
        );
      case 'split':
        return <TrainTestSplit pipeline={pipeline} onSplitChange={handleSplitChange} />;
      case 'model':
        return <ModelSelection pipeline={pipeline} onModelSelect={handleModelSelect} />;
      case 'results':
        return <ResultsView result={result} pipeline={pipeline} onReset={handleReset} />;
      default:
        return null;
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gray-900 relative overflow-hidden">
      {/* Optional subtle gradient for depth, no animation */}
      <div className="absolute inset-0 opacity-5 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900/50 via-gray-900 to-gray-900"></div>
      </div>

      {/* ERROR BAR (Moved up) */}
      {error && (
        <div className="backdrop-blur-sm bg-red-900/20 border-b border-red-400/20 px-6 py-3 flex items-center gap-3 relative z-10">
          <AlertCircle className="w-5 h-5 text-red-300" />
          <p className="text-sm text-red-200">{error}</p>
        </div>
      )}

      {/* MAIN LAYOUT */}
      <div className="flex-1 flex overflow-hidden relative z-10">
        
        {/* LEFT PANEL: Pipeline Flow */}
        <div className="w-72 flex-shrink-0 overflow-y-auto border-r border-gray-700 bg-gray-900/50 custom-scrollbar">
          <div className="px-6 py-4 border-b border-gray-700">
            <div className="flex items-center gap-2">
              {/* UPDATED: Back Button calls onGoBack prop */}
              <button 
                onClick={handleBack}
                className="text-gray-400 hover:text-white transition-colors p-1 rounded-lg hover:bg-gray-700/50"
                title="Go Back to Landing Page"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <Rocket className="w-6 h-6 text-cyan-400" />
              <h2 className="text-lg font-bold text-white">ML Pipeline</h2>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Dataset: {pipeline.dataset_name || 'No dataset uploaded'}
            </p>
          </div>
          <PipelineFlow pipeline={pipeline} onStepClick={handleStepChange} />
        </div>

        {/* CENTER PANEL: Step Content */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <div className="max-w-4xl mx-auto">
            
            {/* IN-CONTENT RUN BUTTON AND EXPLANATION TOGGLE */}
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-3xl font-extrabold text-white">
                {/* Dynamically display step title or a default */}
                {pipeline.current_step.charAt(0).toUpperCase() + pipeline.current_step.slice(1)} Step
              </h1>
              <div className="flex items-center gap-4">
                {/* Toggle button for Explanation Panel */}
                <button 
                  onClick={() => setIsExplanationPanelVisible(!isExplanationPanelVisible)}
                  className="group relative flex items-center gap-2 px-4 py-2 bg-gray-700/50 hover:bg-gray-700/80 text-white/70 hover:text-white font-semibold rounded-xl shadow-md transition-all duration-300"
                  title={isExplanationPanelVisible ? "Hide 'What's Happening' Panel" : "Show 'What's Happening' Panel"}
                >
                  {isExplanationPanelVisible ? (
                    <>
                      <X className="w-4 h-4" />
                      <span>Hide Explanation</span>
                    </>
                  ) : (
                    <>
                      <Menu className="w-4 h-4" />
                      <span>See More</span>
                    </>
                  )}
                </button>

                {/* Run Pipeline Button (Visible when controls are ready) */}
                {pipeline.current_step !== 'results' && canRunPipeline() && (
                  <button
                    onClick={handleRunPipeline}
                    disabled={isRunning}
                    className="group relative flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-semibold rounded-xl shadow-xl transition-all duration-300 transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden"
                  >
                    {isRunning ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Training Model...</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        <span>Run Pipeline</span>
                      </>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 transform -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                  </button>
                )}
              </div>
            </div>

            {renderStepContent()}

            {pipeline.current_step !== 'results' && canProceed() && pipeline.current_step !== 'model' && (
              <div className="mt-8 flex justify-end">
                <button
                  onClick={handleNext}
                  className="group relative flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-semibold rounded-xl shadow-xl transition-all duration-300 transform hover:scale-105 active:scale-95 overflow-hidden"
                >
                  <span>Continue to Next Step</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 transform -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                </button>
              </div>
            )}

            {/* If on Model step, show the run button at the bottom as well */}
            {pipeline.current_step === 'model' && canRunPipeline() && (
              <div className="mt-8 flex justify-end">
                <button
                  onClick={handleRunPipeline}
                  disabled={isRunning}
                  className="group relative flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-semibold rounded-xl shadow-xl transition-all duration-300 transform hover:scale-105 active:scale-95 overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isRunning ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Training Model...</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                      <span>Run Pipeline</span>
                    </>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 transform -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANEL: Explanation Panel (What's Happening) - Now toggled */}
        <div 
          className={`flex-shrink-0 overflow-y-auto border-l border-gray-700 bg-gray-900/50 custom-scrollbar transition-all duration-300 ${isExplanationPanelVisible ? 'w-80' : 'w-0 hidden'}`}
        >
          {isExplanationPanelVisible && <ExplanationPanel step={pipeline.current_step} />}
        </div>
      </div>

      {/* Custom CSS for minimal scrollbar */}
      <style jsx>{`
        /* Apply custom scrollbar styles to elements with the custom-scrollbar class */
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px; /* Width of the vertical scrollbar */
          height: 6px; /* Height of the horizontal scrollbar */
        }

        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: #3b82f6; /* Blue-500 for the thumb (small line) */
          border-radius: 3px;
          border: 1px solid transparent; /* Ensures it looks like a small line */
        }

        .custom-scrollbar::-webkit-scrollbar-track {
          background-color: #1f2937; /* Dark gray for the track */
        }
      `}</style>
    </div>
  );
}