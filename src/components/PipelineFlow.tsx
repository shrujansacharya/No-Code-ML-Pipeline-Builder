import { Database, Settings, Split, Brain, BarChart3, Check, Lock, ArrowRight, Zap, ArrowLeft } from 'lucide-react';
import type { Pipeline } from '../types/pipeline';
import { useState, useEffect } from 'react';

interface PipelineFlowProps {
  pipeline: Pipeline;
  onStepClick: (step: Pipeline['current_step']) => void;
  onBack: () => void;
}

const steps = [
  { id: 'dataset', label: 'DATA INGESTION', description: 'Upload Source Data', icon: Database, color: 'text-emerald-400', glow: 'shadow-emerald-500/50' },
  { id: 'preprocessing', label: 'FEATURE ENG.', description: 'Clean & Normalize', icon: Settings, color: 'text-cyan-400', glow: 'shadow-cyan-500/50' },
  { id: 'split', label: 'DATA SPLIT', description: 'Train / Test Sets', icon: Split, color: 'text-violet-400', glow: 'shadow-violet-500/50' },
  { id: 'model', label: 'MODEL TRAIN', description: 'Algorithm Selection', icon: Brain, color: 'text-amber-400', glow: 'shadow-amber-500/50' },
  { id: 'results', label: 'EVALUATION', description: 'Performance Metrics', icon: BarChart3, color: 'text-rose-400', glow: 'shadow-rose-500/50' },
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
    <div className="w-full h-full flex flex-col relative z-20 overflow-hidden bg-[#0A0F1C]">
      {/* Tech Grid Background */}
      <div className="absolute inset-0 z-0 opacity-20"
        style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.15) 1px, transparent 0)', backgroundSize: '24px 24px' }}>
      </div>

      {/* Header */}
      <div className="relative z-10 p-4 lg:p-6 border-b border-white/5 bg-gradient-to-r from-slate-900 via-slate-900/50 to-transparent">
        <div className="flex items-center gap-4">
          {/* Back Button Integrated */}
          <button
            onClick={onBack}
            className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 hover:border-cyan-500/50 transition-all duration-300 group shadow-lg"
            title="Go Back"
          >
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          </button>

          <div className="hidden lg:flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-900/50">
              <Zap className="w-6 h-6 text-white fill-white" />
            </div>
            <div>
              <h2 className="text-lg font-black text-white tracking-wider"> ML PIPELINE</h2>
              <p className="text-[10px] text-cyan-400 font-mono tracking-[0.2em] uppercase">Builder</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Flow Container */}
      <div className="flex-1 overflow-y-auto custom-scrollbar relative z-10 p-4 lg:p-6 flex flex-col items-center lg:items-stretch">

        {/* The Vertical Track Wire */}
        <div className="absolute left-[2rem] lg:left-[2.5rem] top-0 bottom-0 w-[2px] bg-slate-800 z-0 opacity-50"></div>

        {steps.map((step, index) => {
          const status = getStepStatus(step.id);
          const canAccess = getStepAccess(step.id);
          const Icon = step.icon;
          const isActive = status === 'active';
          const isCompleted = status === 'completed';
          const isLocked = status === 'locked';

          return (
            <div key={step.id} className={`relative z-10 mb-6 lg:mb-8 group ${isLoaded ? 'animate-slide-up' : 'opacity-0'}`} style={{ animationDelay: `${index * 100}ms` }}>

              <button
                onClick={() => canAccess && onStepClick(step.id as Pipeline['current_step'])}
                disabled={!canAccess}
                className="w-full flex items-center gap-4 lg:gap-6 relative text-left"
              >
                {/* NODE / ICON (The Anchor) */}
                <div className={`relative shrink-0 w-12 h-12 lg:w-14 lg:h-14 rounded-full flex items-center justify-center z-20 transition-all duration-500
                    ${isActive
                    ? `bg-slate-900 border-2 border-white box-shadow-glow scale-110`
                    : isCompleted
                      ? 'bg-slate-900 border-2 border-emerald-500'
                      : 'bg-slate-900 border-2 border-slate-700 opacity-60'
                  }
                `}>
                  {/* Inner glowing core */}
                  <div className={`absolute inset-1 rounded-full opacity-20 ${isActive ? 'bg-cyan-400 animate-pulse' : isCompleted ? 'bg-emerald-400' : 'bg-transparent'}`}></div>

                  {isCompleted ? (
                    <Check className="w-6 h-6 text-emerald-400" />
                  ) : (
                    <Icon className={`w-5 h-5 lg:w-6 lg:h-6 transition-colors duration-300 ${isActive ? 'text-white' : isCompleted ? 'text-emerald-400' : 'text-slate-500'}`} />
                  )}

                  {/* Active Halo Ring */}
                  {isActive && (
                    <div className="absolute -inset-3 rounded-full border border-cyan-500/30 animate-[spin_4s_linear_infinite] border-t-cyan-400 border-r-transparent border-b-transparent border-l-transparent"></div>
                  )}
                </div>

                {/* TRACK PROGRESS FILL */}
                {index > 0 && (status === 'active' || status === 'completed') && (
                  <div className="absolute left-[1.5rem] lg:left-[1.75rem] -top-8 h-8 w-[2px] bg-gradient-to-b from-emerald-500 to-cyan-500 z-10 transition-all duration-500"></div>
                )}


                {/* CONTENT CARD */}
                <div className={`hidden lg:block flex-1 p-4 rounded-xl border transition-all duration-300 group-hover:translate-x-1
                    ${isActive
                    ? 'bg-gradient-to-r from-slate-800 to-slate-900 border-cyan-500/30 shadow-[0_0_30px_rgba(6,182,212,0.1)]'
                    : isCompleted
                      ? 'bg-slate-900/50 border-emerald-500/20 opacity-80'
                      : 'bg-transparent border-transparent opacity-40'
                  }
                `}>
                  <div className="flex items-center justify-between mb-1">
                    <span className={`text-xs font-black tracking-widest uppercase ${isActive ? step.color : isCompleted ? 'text-emerald-400' : 'text-slate-500'}`}>
                      0{index + 1} // {step.label}
                    </span>
                    {isActive && <div className={`w-1.5 h-1.5 rounded-full ${step.color.replace('text-', 'bg-')} animate-pulse`}></div>}
                  </div>
                  <div className={`text-sm font-medium ${isActive ? 'text-white' : 'text-slate-400'}`}>
                    {step.description}
                  </div>

                  {/* Arrow Indicator on Hover */}
                  {canAccess && !isActive && (
                    <ArrowRight className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white opacity-0 group-hover:opacity-100 transition-opacity transform group-hover:translate-x-1" />
                  )}
                </div>

              </button>
            </div>
          );
        })}
      </div>


    </div>
  );
}
