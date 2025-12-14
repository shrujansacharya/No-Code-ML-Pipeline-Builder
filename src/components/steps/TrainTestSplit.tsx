import { useState, useEffect } from 'react';
import { Split } from 'lucide-react';
import type { Pipeline } from '../../types/pipeline';

interface TrainTestSplitProps {
  pipeline: Pipeline;
  onSplitChange: (split: number) => void;
}

export default function TrainTestSplit({ pipeline, onSplitChange }: TrainTestSplitProps) {
  const [trainPercent, setTrainPercent] = useState(pipeline.train_test_split * 100);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
    setTrainPercent(pipeline.train_test_split * 100);
  }, [pipeline.train_test_split]);

  const testPercent = 100 - trainPercent;

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    setTrainPercent(value);
    onSplitChange(value / 100);
  };

  const estimatedTrainRows = Math.floor((pipeline.dataset_rows || 0) * (trainPercent / 100));
  const estimatedTestRows = (pipeline.dataset_rows || 0) - estimatedTrainRows;

  return (
    <div className="space-y-6">
      <div className={`animate-slide-up ${isLoaded ? '' : 'opacity-0'}`}>
        <h2 className="text-2xl font-bold text-white mb-2 drop-shadow-lg">Train-Test Split</h2>
        <p className="text-gray-300 drop-shadow-sm">
          Divide your data into training and testing sets
        </p>
      </div>

      <div className="group backdrop-blur-xl bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-400/20 rounded-lg p-4 shadow-xl hover:shadow-glow transition-all duration-300 hover:-translate-y-1 animate-slide-up delay-100">
        <p className="text-sm text-cyan-200 drop-shadow-sm">
          <strong>Training data</strong> teaches the model patterns.{' '}
          <strong>Testing data</strong> checks if it learned correctly.
        </p>
      </div>

      <div className="group backdrop-blur-xl bg-white/8 border border-white/15 rounded-xl p-8 shadow-xl hover:shadow-glow transition-all duration-300 hover:bg-white/12 hover:-translate-y-1 animate-slide-up delay-200">
        <div className="mb-8 relative">
          <div className="flex items-center justify-between mb-4">
            <div className="text-center flex-1">
              <div className="text-4xl font-bold text-cyan-300 mb-1 drop-shadow-sm">
                {trainPercent}%
              </div>
              <div className="text-sm font-medium text-gray-300 drop-shadow-sm">Training</div>
              <div className="text-xs text-gray-400 mt-1 drop-shadow-sm">
                ~{estimatedTrainRows.toLocaleString()} rows
              </div>
            </div>
            <div className="px-4 relative">
              <Split className="w-8 h-8 text-gray-400 drop-shadow-sm" />
              <div className="absolute -inset-2 bg-gradient-to-r from-cyan-400/20 to-blue-400/20 rounded-full blur opacity-0 group-hover:opacity-100 transition-opacity"></div>
            </div>
            <div className="text-center flex-1">
              <div className="text-4xl font-bold text-green-300 mb-1 drop-shadow-sm">
                {testPercent}%
              </div>
              <div className="text-sm font-medium text-gray-300 drop-shadow-sm">Testing</div>
              <div className="text-xs text-gray-400 mt-1 drop-shadow-sm">
                ~{estimatedTestRows.toLocaleString()} rows
              </div>
            </div>
          </div>

          <div className="relative h-12 bg-white/5 border border-white/15 rounded-lg overflow-hidden">
            <div
              className="absolute top-0 left-0 h-full bg-gradient-to-r from-cyan-500 to-blue-600 transition-all duration-300 ease-out flex items-center justify-center shadow-glow"
              style={{ width: `${trainPercent}%` }}
            >
              {trainPercent > 20 && (
                <span className="text-white text-sm font-semibold drop-shadow-sm">Train</span>
              )}
            </div>
            <div
              className="absolute top-0 right-0 h-full bg-gradient-to-r from-green-500 to-emerald-600 transition-all duration-300 ease-out flex items-center justify-center shadow-glow"
              style={{ width: `${testPercent}%` }}
            >
              {testPercent > 20 && (
                <span className="text-white text-sm font-semibold drop-shadow-sm">Test</span>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3 drop-shadow-sm">
              Adjust Split Ratio
            </label>
            <input
              type="range"
              min="60"
              max="90"
              value={trainPercent}
              onChange={handleSliderChange}
              className="w-full h-2 bg-white/5 border border-white/15 rounded-lg appearance-none cursor-pointer slider"
              style={{
                background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${trainPercent}%, #ffffff15 ${trainPercent}%, #ffffff15 100%)`,
              }}
            />
            <div className="flex justify-between text-xs text-gray-400 mt-2 drop-shadow-sm">
              <span>60% Train</span>
              <span>70% Train</span>
              <span>80% Train</span>
              <span>90% Train</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-slide-up delay-300">
        <button
          onClick={() => {
            setTrainPercent(70);
            onSplitChange(0.7);
          }}
          className={`group backdrop-blur-sm bg-white/5 border border-white/15 rounded-lg p-4 shadow-lg hover:shadow-glow transition-all duration-300 hover:-translate-y-1 hover:bg-white/10 hover:border-cyan-400/30 ${
            trainPercent === 70
              ? 'border-cyan-400/50 bg-gradient-to-r from-cyan-500/10 to-blue-500/10'
              : ''
          }`}
        >
          <div className="text-2xl font-bold text-white drop-shadow-sm">70/30</div>
          <div className="text-xs text-gray-300 mt-1 drop-shadow-sm">More testing data</div>
        </button>
        <button
          onClick={() => {
            setTrainPercent(80);
            onSplitChange(0.8);
          }}
          className={`group backdrop-blur-sm bg-white/5 border border-white/15 rounded-lg p-4 shadow-lg hover:shadow-glow transition-all duration-300 hover:-translate-y-1 hover:bg-white/10 hover:border-green-400/30 ${
            trainPercent === 80
              ? 'border-green-400/50 bg-gradient-to-r from-green-500/10 to-emerald-500/10'
              : ''
          }`}
        >
          <div className="text-2xl font-bold text-white drop-shadow-sm">80/20</div>
          <div className="text-xs text-gray-300 mt-1 drop-shadow-sm">
            Recommended
            <span className="ml-1 px-1.5 py-0.5 bg-green-900/20 text-green-300 rounded text-xs drop-shadow-sm">
              Default
            </span>
          </div>
        </button>
        <button
          onClick={() => {
            setTrainPercent(90);
            onSplitChange(0.9);
          }}
          className={`group backdrop-blur-sm bg-white/5 border border-white/15 rounded-lg p-4 shadow-lg hover:shadow-glow transition-all duration-300 hover:-translate-y-1 hover:bg-white/10 hover:border-cyan-400/30 ${
            trainPercent === 90
              ? 'border-cyan-400/50 bg-gradient-to-r from-cyan-500/10 to-blue-500/10'
              : ''
          }`}
        >
          <div className="text-2xl font-bold text-white drop-shadow-sm">90/10</div>
          <div className="text-xs text-gray-300 mt-1 drop-shadow-sm">More training data</div>
        </button>
      </div>

      <div className="backdrop-blur-xl bg-white/8 border border-white/15 rounded-xl p-6 shadow-xl hover:shadow-glow transition-all duration-300 hover:bg-white/12 animate-slide-up delay-400">
        <h3 className="font-semibold text-white mb-3 drop-shadow-sm">Why does this matter?</h3>
        <ul className="space-y-2 text-sm text-gray-300 drop-shadow-sm">
          <li className="flex items-start gap-2">
            <span className="text-cyan-300 mt-1 flex-shrink-0">•</span>
            <span>
              <strong>More training data</strong> helps the model learn better patterns
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-green-300 mt-1 flex-shrink-0">•</span>
            <span>
              <strong>More testing data</strong> gives a more reliable accuracy estimate
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-300 mt-1 flex-shrink-0">•</span>
            <span>
              <strong>80/20 split</strong> is the industry standard for most use cases
            </span>
          </li>
        </ul>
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
        .shadow-glow {
          box-shadow: 0 25px 50px -12px rgba(6, 182, 212, 0.4), 0 0 0 1px rgba(6, 182, 212, 0.1), 0 0 30px rgba(6, 182, 212, 0.15);
        }
      `}</style>
    </div>
  );
}