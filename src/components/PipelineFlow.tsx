import { Database, Settings, Split, Brain, BarChart3, Check, Lock, ArrowRight, Zap, ArrowLeft } from 'lucide-react';
import type { Pipeline } from '../types/pipeline';
import { useState, useEffect } from 'react';

interface PipelineFlowProps {
  pipeline: Pipeline;
  onStepClick: (step: Pipeline['current_step']) => void;
  onBack: () => void;
}

const steps = [
  { id: 'dataset', label: 'Data', icon: Database },
  { id: 'preprocessing', label: 'Process', icon: Settings },
  { id: 'split', label: 'Split', icon: Split },
  { id: 'model', label: 'Model', icon: Brain },
  { id: 'results', label: 'Result', icon: BarChart3 },
] as const;

export default function PipelineFlow({ pipeline, onStepClick, onBack }: PipelineFlowProps) {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  const getStepStatus = (stepId: string) => {
    const stepOrder = ['dataset', 'preprocessing', 'split', 'model', 'results'];
    const currentIndex = stepOrder.indexOf(pipeline.current_step);
    const stepIndex = stepOrder.indexOf(stepId);

    if (stepIndex < currentIndex) return 'completed';
    if (stepIndex === currentIndex) return 'active';
    return 'locked';
  };

  const getStepAccess = (stepId: string) => {
    if (stepId === 'dataset') return true;
    if (stepId === 'preprocessing' && pipeline.dataset_name) return true;
    if (stepId === 'split' && pipeline.dataset_name) return true;
    if (stepId === 'model' && pipeline.dataset_name) return true;
    if (stepId === 'results' && pipeline.status === 'completed') return true;

    // Fallback based on index
    const stepOrder = ['dataset', 'preprocessing', 'split', 'model', 'results'];
    const currentIndex = stepOrder.indexOf(pipeline.current_step);
    const stepIndex = stepOrder.indexOf(stepId);
    return stepIndex <= currentIndex;
  };

  return (
    <div className="w-full bg-slate-950/80 backdrop-blur-md border-b border-white/5 py-3 px-4 lg:px-8 z-20">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">

        {/* Back Button (Left) */}
        <button
          onClick={onBack}
          className="flex-shrink-0 w-8 h-8 lg:w-10 lg:h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-all duration-300 group"
          title="Go Back"
        >
          <ArrowLeft className="w-4 h-4 lg:w-5 lg:h-5 group-hover:-translate-x-1 transition-transform" />
        </button>

        {/* Horizontal Flow Steps */}
        <div className="flex-1 flex items-center justify-center lg:gap-2">
          {steps.map((step, index) => {
            const status = getStepStatus(step.id);
            const canAccess = getStepAccess(step.id);
            const Icon = step.icon;
            const isActive = status === 'active';
            const isCompleted = status === 'completed';

            return (
              <div key={step.id} className="flex items-center flex-1 last:flex-none">

                {/* Step Node */}
                <button
                  onClick={() => canAccess && onStepClick(step.id as Pipeline['current_step'])}
                  disabled={!canAccess}
                  className={`group relative flex items-center gap-2 p-1.5 lg:p-2 pr-3 lg:pr-4 rounded-full transition-all duration-300 border
                        ${isActive
                      ? 'bg-slate-800 border-cyan-500/50 shadow-[0_0_15px_rgba(6,182,212,0.3)] ring-1 ring-cyan-500/20'
                      : isCompleted
                        ? 'bg-slate-900/50 border-emerald-500/30 hover:bg-slate-800'
                        : 'bg-transparent border-transparent opacity-40 cursor-not-allowed'
                    }`}
                >
                  {/* Icon Circle */}
                  <div className={`w-8 h-8 lg:w-9 lg:h-9 rounded-full flex items-center justify-center transition-colors
                            ${isActive
                      ? 'bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-lg'
                      : isCompleted
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : 'bg-white/5 text-gray-500'
                    }`}>
                    {isCompleted ? <Check className="w-4 h-4" /> : <Icon className="w-4 h-4 lg:w-5 lg:h-5" />}
                  </div>

                  {/* Label (Compact) */}
                  <span className={`text-xs lg:text-sm font-bold tracking-wide hidden sm:block
                             ${isActive ? 'text-white' : isCompleted ? 'text-gray-400 group-hover:text-gray-200' : 'text-gray-600'}`}>
                    {step.label}
                  </span>
                </button>

                {/* Connector Line */}
                {index < steps.length - 1 && (
                  <div className="flex-1 h-[2px] mx-2 lg:mx-4 bg-gray-800 rounded-full relative overflow-hidden min-w-[10px]">
                    <div className={`absolute inset-0 bg-gradient-to-r from-emerald-500 to-cyan-500 transition-transform duration-500 origin-left
                                ${isCompleted ? 'scale-x-100' : (isActive && index < steps.indexOf(step as any)) ? 'scale-x-100' : 'scale-x-0'}
                            `}></div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Right Info (Small indicator) */}
        <div className="hidden md:flex items-center gap-2 flex-shrink-0">
          <div className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse"></div>
          <span className="text-[10px] uppercase tracking-widest text-cyan-500/80 font-mono">Pipeline Active</span>
        </div>

      </div>
    </div>
  );
}
