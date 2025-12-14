import { Database, Settings, Split, Brain, BarChart3, Check, Lock } from 'lucide-react';
import type { Pipeline } from '../types/pipeline';
import { useState, useEffect } from 'react';

interface PipelineFlowProps {
  pipeline: Pipeline;
  onStepClick: (step: Pipeline['current_step']) => void;
}

const steps = [
  { id: 'dataset', label: 'Dataset', icon: Database },
  { id: 'preprocessing', label: 'Preprocessing', icon: Settings },
  { id: 'split', label: 'Train-Test Split', icon: Split },
  { id: 'model', label: 'Model Selection', icon: Brain },
  { id: 'results', label: 'Results', icon: BarChart3 },
] as const;

function getStepStatus(
  stepId: string,
  currentStep: string,
  pipeline: Pipeline
): 'completed' | 'active' | 'locked' {
  const stepOrder = ['dataset', 'preprocessing', 'split', 'model', 'results'];
  const currentIndex = stepOrder.indexOf(currentStep);
  const stepIndex = stepOrder.indexOf(stepId);

  if (stepIndex < currentIndex) return 'completed';
  if (stepIndex === currentIndex) return 'active';
  return 'locked';
}

function canAccessStep(stepId: string, pipeline: Pipeline): boolean {
  const stepOrder = ['dataset', 'preprocessing', 'split', 'model', 'results'];
  const currentIndex = stepOrder.indexOf(pipeline.current_step);
  const stepIndex = stepOrder.indexOf(stepId);

  if (stepId === 'dataset') return true;
  if (stepId === 'preprocessing' && pipeline.dataset_name) return true;
  if (stepId === 'split' && pipeline.dataset_name) return true;
  if (stepId === 'model' && pipeline.dataset_name) return true;
  if (stepId === 'results' && pipeline.status === 'completed') return true;

  return stepIndex <= currentIndex;
}

export default function PipelineFlow({ pipeline, onStepClick }: PipelineFlowProps) {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  return (
    <div className="h-full bg-gradient-to-b from-slate-900/80 via-blue-900/80 to-cyan-900/80 backdrop-blur-xl border-r border-white/10 p-6 relative overflow-y-auto">
      <div className="mb-8 animate-slide-up">
        <h2 className="text-lg font-bold text-white mb-2 drop-shadow-lg">Pipeline Flow</h2>
        <p className="text-sm text-gray-300 drop-shadow-sm">Follow these steps in order</p>
      </div>

      <div className="space-y-4">
        {steps.map((step, index) => {
          const status = getStepStatus(step.id, pipeline.current_step, pipeline);
          const canAccess = canAccessStep(step.id, pipeline);
          const Icon = step.icon;
          const isActive = status === 'active';
          const isCompleted = status === 'completed';
          const isLocked = status === 'locked';

          return (
            <div key={step.id} className={`animate-slide-up ${isLoaded ? `delay-${index * 100}` : ''}`}>
              <button
                onClick={() => canAccess && onStepClick(step.id as Pipeline['current_step'])}
                disabled={!canAccess}
                className={`group w-full flex items-center gap-3 p-4 rounded-xl transition-all duration-300 overflow-hidden relative ${
                  isActive
                    ? 'backdrop-blur-xl bg-white/10 border border-cyan-400/30 hover:bg-white/15 hover:shadow-glow hover:-translate-y-1'
                    : isCompleted
                    ? 'backdrop-blur-xl bg-white/8 border border-green-400/30 hover:bg-white/12 hover:shadow-glow hover:-translate-y-1'
                    : 'backdrop-blur-sm bg-white/5 border border-white/10 opacity-60 cursor-not-allowed hover:opacity-60'
                }`}
              >
                <div
                  className={`relative w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-300 ${
                    isActive
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-glow'
                      : isCompleted
                      ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-glow'
                      : 'bg-white/10 text-gray-400 border border-white/20'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="w-5 h-5" />
                  ) : isLocked ? (
                    <Lock className="w-5 h-5" />
                  ) : (
                    <Icon className="w-5 h-5" />
                  )}
                  {isActive && (
                    <div className="absolute inset-0 bg-gradient-to-r from-cyan-400/20 to-blue-400/20 rounded-xl blur opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  )}
                </div>
                <div className="flex-1 text-left">
                  <div
                    className={`font-semibold transition-colors ${
                      isActive ? 'text-cyan-300' : isCompleted ? 'text-green-300' : 'text-gray-400'
                    }`}
                  >
                    {step.label}
                  </div>
                  <div className="text-xs text-gray-300">
                    {isCompleted ? 'Completed' : isActive ? 'In Progress' : 'Locked'}
                  </div>
                </div>
                {isActive && (
                  <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse ml-auto"></div>
                )}
              </button>
              {index < steps.length - 1 && (
                <div className="flex justify-center py-2">
                  <div
                    className={`w-0.5 h-6 transition-colors ${
                      isCompleted || (index < steps.findIndex(s => s.id === pipeline.current_step)) ? 'bg-cyan-400' : 'bg-white/20'
                    }`}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {pipeline.status === 'running' && (
        <div className="mt-8 backdrop-blur-xl bg-white/8 border border-cyan-400/20 rounded-xl p-4 animate-slide-up delay-500">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse" />
            <span className="text-sm font-medium text-cyan-300">Pipeline Running</span>
          </div>
          <p className="text-xs text-gray-300">Training your model...</p>
        </div>
      )}

      <style jsx>{`
        @keyframes slide-up {
          from { 
            opacity: 0; 
            transform: translateY(20px); 
          }
          to { 
            opacity: 1; 
            transform: translateY(0); 
          }
        }
        .animate-slide-up {
          animation: slide-up 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
        }
        .delay-0 { animation-delay: 0s; }
        .delay-100 { animation-delay: 0.1s; }
        .delay-200 { animation-delay: 0.2s; }
        .delay-300 { animation-delay: 0.3s; }
        .delay-400 { animation-delay: 0.4s; }
        .delay-500 { animation-delay: 0.5s; }
        .shadow-glow {
          box-shadow: 0 20px 40px rgba(6, 182, 212, 0.3), 0 0 0 1px rgba(6, 182, 212, 0.1), 0 0 20px rgba(6, 182, 212, 0.1);
        }
      `}</style>
    </div>
  );
}