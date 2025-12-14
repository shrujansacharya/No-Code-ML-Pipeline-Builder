import { Settings, Info } from 'lucide-react';
import type { Pipeline, PreprocessingConfig } from '../../types/pipeline';
import { useState, useEffect } from 'react';

interface PreprocessingStepProps {
  pipeline: Pipeline;
  onConfigChange: (config: PreprocessingConfig) => void;
}

export default function PreprocessingStep({ pipeline, onConfigChange }: PreprocessingStepProps) {
  const config = pipeline.preprocessing_config;
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  const handleToggle = (option: keyof PreprocessingConfig) => {
    const newConfig = { ...config };

    if (option === 'standardization') {
      newConfig.standardization = !config.standardization;
      if (newConfig.standardization) {
        newConfig.normalization = false;
      }
    } else if (option === 'normalization') {
      newConfig.normalization = !config.normalization;
      if (newConfig.normalization) {
        newConfig.standardization = false;
      }
    }

    onConfigChange(newConfig);
  };

  const hasSelection = config.standardization || config.normalization;

  return (
    <div className="space-y-6">
      <div className={`animate-slide-up ${isLoaded ? '' : 'opacity-0'}`}>
        <h2 className="text-2xl font-bold text-white mb-2 drop-shadow-lg">Data Preprocessing</h2>
        <p className="text-gray-300 drop-shadow-sm">
          Choose how to prepare your numeric data for training
        </p>
      </div>

      <div className="group backdrop-blur-xl bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-400/20 rounded-lg p-4 flex items-start gap-3 shadow-xl hover:shadow-glow transition-all duration-300 hover:-translate-y-1 animate-slide-up delay-100">
        <Info className="w-5 h-5 text-cyan-300 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-cyan-200 drop-shadow-sm">
          <strong>Why preprocessing?</strong> Machine learning models work better when numeric values
          are on a similar scale. Choose one method below or skip if your data is already prepared.
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-400/5 to-blue-400/5 opacity-0 group-hover:opacity-100 transition-opacity blur-sm"></div>
      </div>

      <div className="space-y-4">
        <div
          onClick={() => handleToggle('standardization')}
          className={`group cursor-pointer backdrop-blur-xl border-2 rounded-xl p-6 transition-all duration-300 overflow-hidden relative shadow-xl hover:shadow-glow hover:-translate-y-1 hover:scale-105 active:scale-95 ${
            config.standardization
              ? 'border-cyan-400/50 bg-gradient-to-r from-cyan-500/10 to-blue-500/10'
              : 'border-white/15 bg-white/5 hover:border-white/25 hover:bg-white/10'
          } animate-slide-up delay-200`}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-400/5 to-blue-400/5 opacity-0 group-hover:opacity-100 transition-opacity blur-sm"></div>
          <div className="relative flex items-start gap-4 z-10">
            <div className="flex-shrink-0 mt-1 relative">
              <div
                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${
                  config.standardization
                    ? 'border-cyan-400 bg-gradient-to-r from-cyan-500 to-blue-600'
                    : 'border-white/20 bg-white/5'
                }`}
              >
                {config.standardization && (
                  <div className="w-3 h-3 bg-white rounded-full shadow-sm" />
                )}
              </div>
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-white mb-2 drop-shadow-lg">
                Standardization (Z-Score)
              </h3>
              <p className="text-sm text-gray-300 mb-3 drop-shadow-sm">
                Centers data around 0 with standard deviation of 1. Best for most algorithms.
              </p>
              <div className="backdrop-blur-sm bg-white/5 border border-white/10 rounded-lg p-3">
                <div className="text-xs text-gray-400 mb-1 drop-shadow-sm">Formula</div>
                <code className="text-sm text-gray-200 font-mono drop-shadow-sm">
                  (value - mean) / standard_deviation
                </code>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <span className="px-2 py-1 bg-green-900/20 text-green-300 text-xs rounded font-medium drop-shadow-sm">
                  Recommended
                </span>
                <span className="text-xs text-gray-400 drop-shadow-sm">
                  Works well with Linear models, Neural Networks
                </span>
              </div>
            </div>
          </div>
        </div>

        <div
          onClick={() => handleToggle('normalization')}
          className={`group cursor-pointer backdrop-blur-xl border-2 rounded-xl p-6 transition-all duration-300 overflow-hidden relative shadow-xl hover:shadow-glow hover:-translate-y-1 hover:scale-105 active:scale-95 ${
            config.normalization
              ? 'border-green-400/50 bg-gradient-to-r from-green-500/10 to-emerald-500/10'
              : 'border-white/15 bg-white/5 hover:border-white/25 hover:bg-white/10'
          } animate-slide-up delay-300`}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-green-400/5 to-emerald-400/5 opacity-0 group-hover:opacity-100 transition-opacity blur-sm"></div>
          <div className="relative flex items-start gap-4 z-10">
            <div className="flex-shrink-0 mt-1 relative">
              <div
                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${
                  config.normalization
                    ? 'border-green-400 bg-gradient-to-r from-green-500 to-emerald-600'
                    : 'border-white/20 bg-white/5'
                }`}
              >
                {config.normalization && (
                  <div className="w-3 h-3 bg-white rounded-full shadow-sm" />
                )}
              </div>
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-white mb-2 drop-shadow-lg">
                Normalization (Min-Max)
              </h3>
              <p className="text-sm text-gray-300 mb-3 drop-shadow-sm">
                Scales all values between 0 and 1. Good when you need bounded values.
              </p>
              <div className="backdrop-blur-sm bg-white/5 border border-white/10 rounded-lg p-3">
                <div className="text-xs text-gray-400 mb-1 drop-shadow-sm">Formula</div>
                <code className="text-sm text-gray-200 font-mono drop-shadow-sm">
                  (value - min) / (max - min)
                </code>
              </div>
              <div className="mt-3">
                <span className="text-xs text-gray-400 drop-shadow-sm">
                  Works well with Distance-based algorithms, Image data
                </span>
              </div>
            </div>
          </div>
        </div>

        <button
          onClick={() => onConfigChange({})}
          className={`group cursor-pointer backdrop-blur-xl border-2 rounded-xl p-6 transition-all duration-300 overflow-hidden relative shadow-xl hover:shadow-glow hover:-translate-y-1 hover:scale-105 active:scale-95 ${
            !hasSelection
              ? 'border-gray-400/50 bg-gradient-to-r from-gray-500/10 to-gray-600/10'
              : 'border-white/15 bg-white/5 hover:border-white/25 hover:bg-white/10'
          } animate-slide-up delay-400`}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-gray-400/5 to-gray-500/5 opacity-0 group-hover:opacity-100 transition-opacity blur-sm"></div>
          <div className="relative flex items-start gap-4 z-10">
            <div className="flex-shrink-0 mt-1 relative">
              <div
                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${
                  !hasSelection
                    ? 'border-gray-400 bg-gradient-to-r from-gray-500 to-gray-600'
                    : 'border-white/20 bg-white/5'
                }`}
              >
                {!hasSelection && (
                  <div className="w-3 h-3 bg-white rounded-full shadow-sm" />
                )}
              </div>
            </div>
            <div className="flex-1 text-left">
              <h3 className="text-lg font-semibold text-white mb-2 drop-shadow-lg">
                Skip Preprocessing
              </h3>
              <p className="text-sm text-gray-300 drop-shadow-sm">
                Use this if your data is already scaled or prepared
              </p>
            </div>
          </div>
        </button>
      </div>

      <div className="group backdrop-blur-xl bg-white/8 border border-white/15 rounded-xl p-6 shadow-xl hover:shadow-glow transition-all duration-300 hover:bg-white/12 hover:-translate-y-1 animate-slide-up delay-500">
        <div className="flex items-center gap-2 mb-3">
          <Settings className="w-5 h-5 text-cyan-300" />
          <h3 className="font-semibold text-white drop-shadow-sm">Current Configuration</h3>
        </div>
        <div className="text-sm relative">
          {hasSelection ? (
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <span className="text-gray-300 drop-shadow-sm">
                {config.standardization && 'Standardization enabled'}
                {config.normalization && 'Normalization enabled'}
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-gray-500 rounded-full" />
              <span className="text-gray-400 drop-shadow-sm">No preprocessing selected</span>
            </div>
          )}
        </div>
      </div>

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
        .delay-100 { animation-delay: 0.1s; }
        .delay-200 { animation-delay: 0.2s; }
        .delay-300 { animation-delay: 0.3s; }
        .delay-400 { animation-delay: 0.4s; }
        .delay-500 { animation-delay: 0.5s; }
        .shadow-glow {
          box-shadow: 0 25px 50px -12px rgba(6, 182, 212, 0.4), 0 0 0 1px rgba(6, 182, 212, 0.1), 0 0 30px rgba(6, 182, 212, 0.15);
        }
      `}</style>
    </div>
  );
}