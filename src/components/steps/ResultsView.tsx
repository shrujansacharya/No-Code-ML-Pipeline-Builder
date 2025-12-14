import { CheckCircle, TrendingUp, BarChart3, RefreshCw } from 'lucide-react';
import type { ModelResult, Pipeline } from '../../types/pipeline';
import { useState, useEffect } from 'react';

interface ResultsViewProps {
  result: ModelResult | null;
  pipeline: Pipeline;
  onReset: () => void;
}

export default function ResultsView({ result, pipeline, onReset }: ResultsViewProps) {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  if (!result) {
    return (
      <div className="space-y-6">
        <div className={`animate-slide-up ${isLoaded ? '' : 'opacity-0'}`}>
          <h2 className="text-2xl font-bold text-white mb-2 drop-shadow-lg">Results</h2>
          <p className="text-gray-300 drop-shadow-sm">Train your model to see results here</p>
        </div>
        <div className="group backdrop-blur-xl bg-white/5 border border-white/15 rounded-xl p-12 text-center shadow-xl hover:shadow-glow transition-all duration-300 hover:bg-white/10 hover:-translate-y-1 animate-slide-up delay-100">
          <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4 drop-shadow-sm" />
          <p className="text-gray-300 drop-shadow-sm">No results yet. Complete the previous steps and run the pipeline.</p>
        </div>
      </div>
    );
  }

  const isClassification = result.task_type === 'classification';

  let primaryMetric: number;
  let metricName: string;
  let metricColor: string;

  if (isClassification) {
    primaryMetric = result.visualization_data?.accuracy ?? result.accuracy ?? 0;
    metricName = 'Accuracy';
    metricColor = primaryMetric >= 80 ? 'green' : primaryMetric >= 60 ? 'yellow' : 'red';
  } else {
    primaryMetric = result.visualization_data?.r2_score ?? result.r2_score ?? 0;
    metricName = 'R² Score';
    metricColor = primaryMetric >= 0.8 ? 'green' : primaryMetric >= 0.6 ? 'yellow' : 'red';
  }

  const colorClasses = {
    green: {
      bg: 'bg-gradient-to-r from-green-500/10 to-emerald-500/10',
      border: 'border-green-400/30',
      text: 'text-green-200',
      icon: 'text-green-300',
      bar: 'bg-gradient-to-r from-green-500 to-emerald-600',
    },
    yellow: {
      bg: 'bg-gradient-to-r from-yellow-500/10 to-amber-500/10',
      border: 'border-yellow-400/30',
      text: 'text-yellow-200',
      icon: 'text-yellow-300',
      bar: 'bg-gradient-to-r from-yellow-500 to-amber-600',
    },
    red: {
      bg: 'bg-gradient-to-r from-red-500/10 to-rose-500/10',
      border: 'border-red-400/30',
      text: 'text-red-200',
      icon: 'text-red-300',
      bar: 'bg-gradient-to-r from-red-500 to-rose-600',
    },
  };

  const colors = colorClasses[metricColor as keyof typeof colorClasses];

  const getInterpretation = (metric: number, isClassification: boolean) => {
    if (isClassification) {
      if (metric >= 90) return 'Excellent! Your model performs very well.';
      if (metric >= 80) return 'Great! Your model has strong predictive power.';
      if (metric >= 70) return 'Good! Your model shows promising results.';
      if (metric >= 60) return 'Fair. Consider trying different preprocessing or models.';
      return 'Your model needs improvement. Try adjusting your configuration.';
    } else {
      if (metric >= 0.9) return 'Excellent! Your model explains most of the variance.';
      if (metric >= 0.8) return 'Great! Your model has strong explanatory power.';
      if (metric >= 0.7) return 'Good! Your model shows promising results.';
      if (metric >= 0.5) return 'Fair. Consider trying different preprocessing or models.';
      return 'Your model needs improvement. Try adjusting your configuration.';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between animate-slide-up">
        <div className={`animate-slide-up delay-100 ${isLoaded ? '' : 'opacity-0'}`}>
          <h2 className="text-2xl font-bold text-white mb-2 drop-shadow-lg">Your Model Results</h2>
          <p className="text-gray-300 drop-shadow-sm">Training completed successfully</p>
        </div>
        <button
          onClick={onReset}
          className="group relative flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 text-gray-300 rounded-lg transition-all duration-300 border border-white/15 hover:border-white/25 hover:shadow-glow transform hover:scale-105 active:scale-95 overflow-hidden"
        >
          <RefreshCw className="w-4 h-4 group-hover:rotate-180 transition-transform" />
          <span>New Pipeline</span>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12 transform -translate-x-40 group-hover:translate-x-40 transition-transform duration-700"></div>
        </button>
      </div>

      <div className={`group backdrop-blur-xl ${colors.bg} border ${colors.border} rounded-xl p-6 shadow-xl hover:shadow-glow transition-all duration-300 hover:-translate-y-1 animate-slide-up delay-200`}>
        <div className="flex items-start gap-4 relative">
          <div className="relative w-12 h-12 bg-white/10 backdrop-blur-sm rounded-lg flex items-center justify-center border border-white/20">
            <CheckCircle className={`w-7 h-7 ${colors.icon} drop-shadow-sm`} />
            <div className="absolute inset-0 bg-gradient-to-r from-green-400/20 to-emerald-400/20 rounded-lg blur opacity-0 group-hover:opacity-100 transition-opacity"></div>
          </div>
          <div className="flex-1">
            <h3 className={`text-lg font-semibold ${colors.text} mb-2 drop-shadow-sm`}>{metricName}</h3>
            <div className="flex items-baseline gap-3 mb-3">
              <div className="text-5xl font-bold text-white drop-shadow-2xl">
                {isClassification ? `${primaryMetric.toFixed(1)}%` : primaryMetric.toFixed(3)}
              </div>
              <div className="text-sm text-gray-300 drop-shadow-sm">
                {result.metrics.test_size} test samples
              </div>
            </div>
            <p className={`text-sm ${colors.text} drop-shadow-sm`}>
              {getInterpretation(primaryMetric, isClassification)}
            </p>
          </div>
        </div>
      </div>

      <div className="group backdrop-blur-xl bg-white/8 border border-white/15 rounded-xl p-6 shadow-xl hover:shadow-glow transition-all duration-300 hover:bg-white/12 hover:-translate-y-1 animate-slide-up delay-300">
        <h3 className="font-semibold text-white mb-4 drop-shadow-sm">Performance Visualization</h3>
        <div className="space-y-4 relative">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-gray-300 drop-shadow-sm">Model Performance</span>
            <span className="font-semibold text-white drop-shadow-sm">
              {isClassification ? `${primaryMetric.toFixed(1)}%` : primaryMetric.toFixed(3)}
            </span>
          </div>
          <div className="h-8 bg-white/5 border border-white/15 rounded-lg overflow-hidden">
            <div
              className={`h-full ${colors.bar} transition-all duration-1000 ease-out flex items-center justify-center shadow-glow`}
              style={{ width: `${isClassification ? primaryMetric : (primaryMetric * 100)}%` }}
            >
              {(isClassification ? primaryMetric : (primaryMetric * 100)) > 15 && (
                <span className="text-white text-sm font-semibold drop-shadow-sm">
                  {isClassification ? `${primaryMetric.toFixed(1)}%` : primaryMetric.toFixed(3)}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-slide-up delay-400">
        <div className="group backdrop-blur-xl bg-white/8 border border-white/15 rounded-xl p-6 shadow-xl hover:shadow-glow transition-all duration-300 hover:bg-white/12 hover:-translate-y-1">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-cyan-300" />
            <h3 className="font-semibold text-white drop-shadow-sm">Training Details</h3>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-300 drop-shadow-sm">Training Samples</span>
              <span className="text-sm font-semibold text-white drop-shadow-sm">
                {result.metrics.train_size.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-300 drop-shadow-sm">Testing Samples</span>
              <span className="text-sm font-semibold text-white drop-shadow-sm">
                {result.metrics.test_size.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-300 drop-shadow-sm">Features Used</span>
              <span className="text-sm font-semibold text-white drop-shadow-sm">
                {result.visualization_data.feature_count}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-300 drop-shadow-sm">Model Type</span>
              <span className="text-sm font-semibold text-white drop-shadow-sm">
                {pipeline.selected_model === 'logistic_regression'
                  ? 'Logistic Regression'
                  : 'Decision Tree'}
              </span>
            </div>
          </div>
        </div>

        <div className="group backdrop-blur-xl bg-white/8 border border-white/15 rounded-xl p-6 shadow-xl hover:shadow-glow transition-all duration-300 hover:bg-white/12 hover:-translate-y-1">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="w-5 h-5 text-purple-300" />
            <h3 className="font-semibold text-white drop-shadow-sm">Predictions Distribution</h3>
          </div>
          <div className="space-y-3">
            {Object.entries(result.visualization_data.predictions_distribution).map(
              ([cls, count]) => (
                <div key={cls}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-300 drop-shadow-sm">Class {cls}</span>
                    <span className="font-semibold text-white drop-shadow-sm">{count as number}</span>
                  </div>
                  <div className="h-2 bg-white/5 border border-white/15 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-purple-500 to-indigo-600 shadow-glow"
                      style={{
                        width: `${
                          ((count as number) / result.metrics.test_size) * 100
                        }%`,
                      }}
                    />
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      </div>

      <div className="group backdrop-blur-xl bg-gradient-to-r from-blue-900/20 to-cyan-900/20 border border-blue-500/20 rounded-xl p-6 shadow-2xl hover:shadow-glow transition-all duration-300 hover:-translate-y-1 animate-slide-up delay-500">
        <h3 className="font-semibold text-cyan-200 mb-3 drop-shadow-sm">What does this mean?</h3>
        <p className="text-sm text-cyan-200 leading-relaxed mb-4 drop-shadow-sm">
          {isClassification ? (
            <>Your model correctly predicts outcomes{' '}
            <strong>{primaryMetric.toFixed(1)}%</strong> of the time when tested on data
            it hasn't seen before. This accuracy score tells you how reliable your model is for
            making predictions.</>
          ) : (
            <>Your model explains <strong>{(primaryMetric * 100).toFixed(1)}%</strong> of the variance
            in the target variable. This R² score indicates how well your model fits the data.</>
          )}
        </p>
        <div className="backdrop-blur-sm bg-white/5 border border-white/10 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-gray-200 mb-2 drop-shadow-sm">Next Steps:</h4>
          <ul className="space-y-1 text-sm text-gray-300 drop-shadow-sm">
            <li className="flex items-start gap-2">
              <span className="text-cyan-300 mt-1 flex-shrink-0">•</span>
              <span>Try different preprocessing methods to see if accuracy improves</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cyan-300 mt-1 flex-shrink-0">•</span>
              <span>Experiment with the other model algorithm</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cyan-300 mt-1 flex-shrink-0">•</span>
              <span>Adjust the train-test split ratio</span>
            </li>
          </ul>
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