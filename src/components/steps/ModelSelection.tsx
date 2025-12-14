import { Brain, TrendingUp, GitBranch, Info } from 'lucide-react';
import type { Pipeline } from '../../types/pipeline';
import { useState, useEffect } from 'react';

interface ModelSelectionProps {
  pipeline: Pipeline;
  onModelSelect: (model: 'logistic_regression' | 'decision_tree') => void;
}

const models = [
  {
    id: 'logistic_regression' as const,
    name: 'Logistic Regression',
    icon: TrendingUp,
    difficulty: 'Beginner',
    description: 'A simple and interpretable algorithm that works well for binary classification.',
    whenToUse: 'Best for predicting yes/no outcomes and when you want to understand which features are most important.',
    strengths: ['Fast training', 'Easy to interpret', 'Works well with small datasets'],
    color: 'blue',
  },
  {
    id: 'decision_tree' as const,
    name: 'Decision Tree Classifier',
    icon: GitBranch,
    difficulty: 'Beginner',
    description: 'Creates a tree-like model of decisions based on features in your data.',
    whenToUse: 'Great for understanding decision rules and works well with both numeric and categorical data.',
    strengths: ['Visual decision rules', 'Handles non-linear patterns', 'No data scaling needed'],
    color: 'green',
  },
];

export default function ModelSelection({ pipeline, onModelSelect }: ModelSelectionProps) {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  return (
    <div className="space-y-6">
      <div className={`animate-slide-up ${isLoaded ? '' : 'opacity-0'}`}>
        <h2 className="text-2xl font-bold text-white mb-2 drop-shadow-lg">Choose Your Model</h2>
        <p className="text-gray-300 drop-shadow-sm">
          Select which machine learning algorithm to train on your data
        </p>
      </div>

      <div className="group backdrop-blur-xl bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-400/20 rounded-lg p-4 flex items-start gap-3 shadow-xl hover:shadow-glow transition-all duration-300 hover:-translate-y-1 animate-slide-up delay-100">
        <Info className="w-5 h-5 text-cyan-300 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-cyan-200 drop-shadow-sm">
          Both models are beginner-friendly. <strong>Logistic Regression</strong> is simpler,
          while <strong>Decision Trees</strong> can capture more complex patterns.
        </div>
      </div>

      <div className="space-y-4">
        {models.map((model, index) => {
          const Icon = model.icon;
          const isSelected = pipeline.selected_model === model.id;
          const colorClasses = {
            blue: {
              border: 'border-cyan-400/50',
              bg: 'bg-gradient-to-r from-cyan-500/10 to-blue-500/10',
              icon: 'bg-gradient-to-r from-cyan-500 to-blue-600',
              badge: 'bg-cyan-900/20 text-cyan-300',
            },
            green: {
              border: 'border-green-400/50',
              bg: 'bg-gradient-to-r from-green-500/10 to-emerald-500/10',
              icon: 'bg-gradient-to-r from-green-500 to-emerald-600',
              badge: 'bg-green-900/20 text-green-300',
            },
          };
          const colors = colorClasses[model.color];

          return (
            <div
              key={model.id}
              onClick={() => onModelSelect(model.id)}
              className={`group cursor-pointer backdrop-blur-xl border-2 rounded-xl p-6 transition-all duration-300 overflow-hidden relative shadow-xl hover:shadow-glow hover:-translate-y-2 hover:scale-105 active:scale-95 ${
                isSelected
                  ? `${colors.border} ${colors.bg}`
                  : 'border-white/15 bg-white/5 hover:border-white/25 hover:bg-white/10'
              } animate-slide-up delay-${index * 100 + 200}`}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-400/5 to-blue-400/5 opacity-0 group-hover:opacity-100 transition-opacity blur-sm"></div>
              <div className="relative flex items-start gap-4 z-10">
                <div className="flex-shrink-0 relative">
                  <div
                    className={`w-12 h-12 rounded-lg flex items-center justify-center shadow-lg ${
                      isSelected ? colors.icon : 'bg-white/10 border border-white/20'
                    } transition-all duration-300`}
                  >
                    <Icon className={`w-6 h-6 ${isSelected ? 'text-white' : 'text-gray-400'} drop-shadow-sm`} />
                  </div>
                  {isSelected && (
                    <div className="absolute -inset-1 bg-gradient-to-r from-cyan-400/20 to-blue-400/20 rounded-lg blur opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="text-xl font-bold text-white drop-shadow-lg">{model.name}</h3>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-sm border border-white/10 ${
                        isSelected ? colors.badge : 'bg-white/5 text-gray-400'
                      } transition-all duration-300`}
                    >
                      {model.difficulty}
                    </span>
                  </div>
                  <p className="text-gray-300 mb-4 drop-shadow-sm">{model.description}</p>

                  <div className="mb-4 backdrop-blur-sm bg-white/5 border border-white/10 rounded-lg p-4 transition-all duration-300">
                    <h4 className="text-sm font-semibold text-gray-200 mb-2 drop-shadow-sm">When to use:</h4>
                    <p className="text-sm text-gray-300 drop-shadow-sm">{model.whenToUse}</p>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-gray-200 mb-2 drop-shadow-sm">Strengths:</h4>
                    <div className="flex flex-wrap gap-2">
                      {model.strengths.map((strength, sIndex) => (
                        <span
                          key={sIndex}
                          className="px-3 py-1 bg-white/5 border border-white/10 text-gray-300 rounded-full text-xs transition-all duration-200 hover:scale-105"
                        >
                          {strength}
                        </span>
                      ))}
                    </div>
                  </div>

                  {isSelected && (
                    <div className="mt-4 flex items-center gap-2 text-sm font-medium text-cyan-300 drop-shadow-sm">
                      <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse" />
                      <span>Selected</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {pipeline.selected_model && (
        <div className="group backdrop-blur-xl bg-white/8 border border-white/15 rounded-xl p-6 shadow-xl hover:shadow-glow transition-all duration-300 hover:bg-white/12 hover:-translate-y-1 animate-slide-up delay-500">
          <div className="flex items-center gap-2 mb-3">
            <Brain className="w-5 h-5 text-cyan-300" />
            <h3 className="font-semibold text-white drop-shadow-sm">Ready to Train</h3>
          </div>
          <p className="text-sm text-gray-300 drop-shadow-sm">
            You've selected{' '}
            <strong className="text-cyan-300">
              {models.find((m) => m.id === pipeline.selected_model)?.name}
            </strong>
            . Click "Run Pipeline" below to train your model and see results.
          </p>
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