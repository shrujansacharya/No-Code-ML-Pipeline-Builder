import { useState, useEffect, useRef } from 'react';
import { ArrowRight, Play, Loader2, AlertCircle, CheckCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Pipeline, ModelResult, PreprocessingConfig, ColumnInfo } from '../types/pipeline';
import PipelineFlow from './PipelineFlow';
import DatasetUpload from './steps/DatasetUpload';
import PreprocessingStep from './steps/PreprocessingStep';
import TrainTestSplit from './steps/TrainTestSplit';
import ModelSelection from './steps/ModelSelection';
import ResultsView from './steps/ResultsView';
import TrainingScreen from './TrainingScreen';

interface WorkspaceProps {
  onGoBack: () => void;
}

export default function Workspace({ onGoBack }: WorkspaceProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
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

  useEffect(() => {
    // Start fresh each time the page loads
    createNewPipeline();
  }, []);

  // Scroll to top when step changes or target selector toggles
  useEffect(() => {
    const scrollToTop = () => {
      // Scroll the container
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop = 0;
      }
      // Also scroll the window (important for mobile/some layouts)
      window.scrollTo(0, 0);
      document.body.scrollTop = 0;
      document.documentElement.scrollTop = 0;
    };

    // Immediate scroll
    scrollToTop();

    // Delayed scroll to handle layout shifts/animations
    const timer = setTimeout(() => {
      scrollToTop();
    }, 100);

    return () => clearTimeout(timer);
  }, [pipeline.current_step, showTargetSelector]);

  const createNewPipeline = async () => {
    // ... existing implementation ...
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

  const updatePipeline = async (updates: Partial<Pipeline>) => {
    // ... existing implementation ...
    const newPipeline = { ...pipeline, ...updates };
    setPipeline(newPipeline);

    if (pipeline.id) {
      try {
        const dbUpdates: any = { ...updates };
        delete dbUpdates.ai_insights;
        delete dbUpdates.dataset_preview;

        await supabase.from('pipelines').update(dbUpdates).eq('id', pipeline.id);
      } catch (err) {
        console.error('Error updating pipeline:', err);
      }
    }
  };

  // ... (handleDatasetUpload, handleDatasetDelete, handlePreprocessingChange, handleSplitChange remain same) ... 

  const handleDatasetUpload = async (data: {
    dataset_name: string;
    dataset_rows: number;
    dataset_columns: number;
    column_info: ColumnInfo[];
    dataset_preview: any[];
    dataset_json: string;
    ai_insights?: any;
  }) => {
    setDatasetJson(data.dataset_json);

    // Auto-detect target
    const target = data.column_info.find(
      (col) => col.type === 'categorical' && col.unique_values <= 20
    );
    if (target) {
      setTargetColumn(target.name);
    }

    await updatePipeline({
      dataset_name: data.dataset_name,
      dataset_rows: data.dataset_rows,
      dataset_columns: data.dataset_columns,
      column_info: data.column_info,
      dataset_preview: data.dataset_preview,
      status: 'draft',
      ai_insights: data.ai_insights
    });
  };

  const handleDatasetDelete = async () => {
    setDatasetJson(null);
    setTargetColumn(null);
    setShowTargetSelector(false);

    await updatePipeline({
      dataset_name: undefined,
      dataset_rows: 0,
      dataset_columns: 0,
      column_info: [],
      dataset_preview: [],
      status: 'draft',
      current_step: 'dataset',
      ai_insights: undefined
    });
  };

  const handlePreprocessingChange = async (config: PreprocessingConfig) => {
    await updatePipeline({ preprocessing_config: config });
  };

  const handleSplitChange = async (split: number) => {
    await updatePipeline({ train_test_split: split });
  };

  const handleModelSelect = async (modelId: string) => {
    const newSelection = pipeline.selected_model === modelId ? undefined : (modelId as any);
    // @ts-ignore
    await updatePipeline({ selected_model: newSelection });
  };

  const handleReset = () => {
    setResult(null);
    handleDatasetDelete();
    createNewPipeline();
  };

  const handleStepChange = (step: Pipeline['current_step']) => {
    updatePipeline({ current_step: step });
  };

  const handleBack = () => {
    onGoBack();
  };

  // ... renderStepContent (partially managed below for the target toggle) ...

  const handleNext = () => {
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
      const endpoint = pipeline.selected_model === 'auto_compare' ? '/compare-models' : '/train-model';

      const response = await fetch(`${apiUrl}${endpoint}`, {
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

      // Augment visualization data with comparison results if they exist
      const augmentedVizData = {
        ...data.visualization_data,
        leaderboard: data.leaderboard,
        reasoning: data.reasoning,
        winner: data.winner
      };

      const { error: resultError } = await supabase.from('results').insert([
        {
          pipeline_id: pipeline.id,
          accuracy: data.accuracy || (data.winner ? data.winner.score : 0),
          metrics: data.metrics,
          visualization_data: augmentedVizData,
        },
      ]);

      if (resultError) throw resultError;

      // Ensure local result state has the new fields accessible
      setResult({
        ...data,
        visualization_data: augmentedVizData
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to train model');
      await updatePipeline({ status: 'failed' });
    } finally {
      setIsRunning(false);
    }
  };

  // Moved renderStepContent here to ensure all handlers are defined
  const renderStepContent = () => {
    switch (pipeline.current_step) {
      case 'dataset':
        return (
          <>
            {!showTargetSelector ? (
              <DatasetUpload
                pipeline={pipeline}
                onUploadComplete={handleDatasetUpload}
                onDelete={handleDatasetDelete}
                onNext={() => setShowTargetSelector(true)}
                showTargetSelector={showTargetSelector}
              />
            ) : (
              <div className="animate-slide-up">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-2xl font-bold text-white">Select Target Variable</h3>
                    <p className="text-gray-400 text-sm mt-1">Which column do you want to predict?</p>
                  </div>
                  <button
                    onClick={() => setShowTargetSelector(false)}
                    className="text-xs text-gray-500 hover:text-white underline"
                  >
                    Changed mind? Re-upload
                  </button>
                </div>

                <div className="mb-6 flex items-start gap-3 p-3 bg-green-500/10 border border-green-500/20 rounded-lg text-sm text-green-200">
                  <div className="text-lg mt-0.5">💡</div>
                  <div>
                    <span className="font-bold text-green-400">Green Cards</span> indicate recommended target variables (e.g. categorical columns with 2-20 classes).
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {pipeline.column_info.map((col) => {
                    const totalRows = pipeline.dataset_rows || 100;
                    const isSuitableTarget =
                      col.type === 'categorical' &&
                      col.unique_values > 1 &&
                      col.unique_values <= 20 &&
                      col.unique_values < totalRows;

                    return (
                      <button
                        key={col.name}
                        onClick={() => setTargetColumn(prev => prev === col.name ? null : col.name)}
                        className={`group p-4 rounded-xl border-2 text-left transition-all duration-300 relative overflow-hidden ${targetColumn === col.name
                          ? 'border-cyan-400 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 shadow-lg shadow-cyan-500/20 ring-1 ring-cyan-400/20 z-10 scale-[1.02]'
                          : isSuitableTarget
                            ? 'border-emerald-500/50 bg-gradient-to-br from-emerald-500/10 via-emerald-500/5 to-transparent hover:border-emerald-400 hover:shadow-[0_0_20px_-5px_rgba(16,185,129,0.3)] hover:bg-emerald-500/10'
                            : 'border-white/5 bg-white/5 opacity-60 hover:opacity-100 hover:border-white/20'
                          }`}
                      >
                        {/* ... content ... */}
                        {isSuitableTarget && !targetColumn && (
                          <div className="absolute top-0 right-0 p-1.5 bg-emerald-500 text-black rounded-bl-lg">
                            <div className="text-[10px] font-bold uppercase tracking-tighter leading-none px-1">Rec</div>
                          </div>
                        )}
                        <div className="flex items-center justify-between mb-2">
                          <div className={`font-bold text-lg tracking-tight ${isSuitableTarget ? 'text-emerald-300 group-hover:text-emerald-200' : 'text-white'}`}>{col.name}</div>
                          {isSuitableTarget && <div className="text-emerald-400 text-lg group-hover:scale-110 transition-transform shadow-emerald-500/50 drop-shadow-sm">✨</div>}
                        </div>

                        <div className="flex flex-col gap-1">
                          <div className="flex items-center justify-between text-xs text-gray-400 font-mono">
                            <span>TYPE</span>
                            <span className="uppercase text-white/70">{col.type}</span>
                          </div>
                          <div className="flex items-center justify-between text-xs text-gray-400 font-mono">
                            <span>CLASSES</span>
                            <span className="text-white/70">{col.unique_values}</span>
                          </div>
                        </div>

                        {targetColumn === col.name && (
                          <div className="mt-3 pt-3 border-t border-cyan-500/20 flex items-center gap-2 text-cyan-300 text-xs font-bold uppercase tracking-wider">
                            <CheckCircle className="w-3 h-3" /> Selected Target
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Immediate Continue Button for Target Selection */}
            {showTargetSelector && targetColumn && (
              <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50 animate-fade-in-up w-full max-w-xs px-4">
                <button
                  onClick={handleNext}
                  className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold rounded-2xl shadow-2xl hover:scale-105 active:scale-95 transition-all duration-300 border border-white/20"
                >
                  <span>Continue to Process</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </>
        );
      case 'preprocessing':
        return (
          <>
            <PreprocessingStep pipeline={pipeline} onConfigChange={handlePreprocessingChange} />

            {/* Immediate Continue Button for Preprocessing */}
            {canProceed() && (
              <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50 animate-fade-in-up w-full max-w-xs px-4">
                <button
                  onClick={handleNext}
                  className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold rounded-2xl shadow-2xl hover:scale-105 active:scale-95 transition-all duration-300 border border-white/20"
                >
                  <span>Continue to Split</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </>
        );
      case 'split':
        return <TrainTestSplit pipeline={pipeline} onSplitChange={handleSplitChange} />;
      case 'model':
        return (
          <>
            <ModelSelection pipeline={pipeline} onModelSelect={handleModelSelect} />

            {/* Immediate Start Button for Model */}
            {pipeline.current_step === 'model' && pipeline.selected_model && canRunPipeline() && (
              <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50 animate-fade-in-up w-full max-w-xs px-4">
                <button
                  onClick={handleRunPipeline}
                  disabled={isRunning}
                  className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold rounded-2xl shadow-2xl hover:scale-105 active:scale-95 transition-all duration-300 border border-white/20"
                >
                  {isRunning ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Starting...</span>
                    </>
                  ) : (
                    <>
                      <span>Start Training</span>
                      <Play className="w-5 h-5 fill-current" />
                    </>
                  )}
                </button>
              </div>
            )}
          </>
        );
      case 'results':
        return <ResultsView result={result} pipeline={pipeline} onReset={handleReset} />;
      default:
        return null;
    }
  };

  // ... (rest is mostly same, just adding ref to main div)

  return (
    <div className="min-h-screen lg:h-screen flex flex-col bg-gray-900 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 opacity-5 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900/50 via-gray-900 to-gray-900"></div>
      </div>

      {/* TOP: PIPELINE FLOW (Horizontal) */}
      <PipelineFlow pipeline={pipeline} onStepClick={handleStepChange} onBack={handleBack} />

      {/* ERROR BAR */}
      {error && (
        <div className="backdrop-blur-sm bg-red-900/20 border-b border-red-400/20 px-4 lg:px-6 py-3 flex items-center gap-3 relative z-20">
          <AlertCircle className="w-5 h-5 text-red-300 flex-shrink-0" />
          <p className="text-sm text-red-200">{error}</p>
        </div>
      )}

      {/* MAIN CONTENT AREA */}
      <div ref={scrollContainerRef} className="flex-1 overflow-y-auto p-4 lg:p-8 custom-scrollbar relative z-10 w-full">
        <div className="max-w-5xl mx-auto pb-20"> {/* pb-20 for bottom breathing room */}
          {/* Same as before... */}
          {isRunning ? (
            <div className="py-20 animate-fade-in">
              <TrainingScreen />
            </div>
          ) : (
            <>
              {/* Run Pipeline & Next Button Controls (Sticky or at top of content) */}
              <div className="flex flex-col sm:flex-row justify-center sm:justify-between items-start sm:items-center gap-4 mb-8">
                <h1 className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
                  {pipeline.current_step === 'preprocessing' ? 'Feature Engineering' :
                    pipeline.current_step.charAt(0).toUpperCase() + pipeline.current_step.slice(1)}
                </h1>

                <div className="flex items-center gap-4 w-full sm:w-auto">
                  {/* Run Pipeline Button - Hidden for clarity in mobile flow, rely on floating buttons */}
                </div>
              </div>

              {/* STEP CONTENT */}
              {renderStepContent()}

              {/* Navigation Buttons (Bottom) - Only show if NOT dataset target selector (handled above) */}

              <div className="mt-10 flex justify-end gap-4">
                {/* Conditionally show NEXT button (Standard flow) */}
                {/* We hide this standard button for 'dataset' when target selector is shown because we added a special floating one */}
                {pipeline.current_step !== 'results' && canProceed() && pipeline.current_step !== 'model' && pipeline.current_step !== 'preprocessing' && pipeline.current_step !== 'dataset' && (
                  <button
                    onClick={handleNext}
                    className="w-full sm:w-auto group relative flex items-center justify-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold rounded-xl transition-all duration-300 hover:scale-105 active:scale-95"
                  >
                    <span>Continue</span>
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </button>
                )}

                {/* REMOVED OLD MODEL BUTTON FROM HERE, IT IS NOW FLOATING IN RENDERSTEPCONTENT */}
              </div>
            </>
          )}

        </div>
      </div>
    </div>
  );
}