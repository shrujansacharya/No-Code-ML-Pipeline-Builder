import { Info, Lightbulb, ArrowRight } from 'lucide-react';
import type { Pipeline } from '../types/pipeline';
import { useState, useEffect } from 'react';

interface ExplanationPanelProps {
  step: Pipeline['current_step'];
}

const explanations = {
  dataset: {
    title: 'Upload Your Dataset',
    what: 'This is where you provide the data that your machine learning model will learn from.',
    why: 'Machine learning models need examples to learn patterns. Your dataset contains these examples.',
    next: 'After uploading, you can preview your data and move to preprocessing.',
    tips: [
      'Use CSV or Excel files',
      'Make sure your data has clear column names',
      'Include a column that represents what you want to predict',
    ],
  },
  preprocessing: {
    title: 'Data Preprocessing',
    what: 'Preprocessing prepares your data by transforming numeric values to a consistent scale.',
    why: 'Machine learning models work better when all numbers are in a similar range. Without preprocessing, features with larger numbers might dominate the learning process.',
    next: 'Once configured, you will split your data into training and testing sets.',
    tips: [
      'Standardization: Centers data around 0 (mean=0, std=1)',
      'Normalization: Scales data between 0 and 1',
      'You can skip this step if your data is already prepared',
    ],
  },
  split: {
    title: 'Train-Test Split',
    what: 'Your data is divided into two parts: training data and testing data.',
    why: 'Training data teaches the model patterns. Testing data checks if the model learned correctly and can make predictions on new, unseen data.',
    next: 'After splitting, you will choose which machine learning algorithm to use.',
    tips: [
      'Common split: 80% training, 20% testing',
      'More training data = better learning',
      'Testing data must be separate to get honest accuracy',
    ],
  },
  model: {
    title: 'Choose Your Model',
    what: 'Select which machine learning algorithm will learn from your data.',
    why: 'Different algorithms work better for different types of problems. We offer beginner-friendly options.',
    next: 'After selection, you can run the pipeline to train your model and see results.',
    tips: [
      'Logistic Regression: Simple and interpretable',
      'Decision Tree: Easy to understand, shows decision rules',
      'Start with Logistic Regression if unsure',
    ],
  },
  results: {
    title: 'Your Model Results',
    what: 'See how well your model learned to make predictions.',
    why: 'Accuracy tells you what percentage of predictions are correct. Visualizations help you understand model performance.',
    next: 'You can start a new pipeline or adjust your configuration to improve results.',
    tips: [
      'Accuracy above 80% is generally good',
      'Compare training vs testing accuracy',
      'Try different preprocessing or models to improve',
    ],
  },
};

export default function ExplanationPanel({ step }: ExplanationPanelProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const content = explanations[step];

  useEffect(() => {
    setIsLoaded(true);
  }, [step]);

  return (
    <div className="h-full bg-gradient-to-br from-slate-900/80 via-blue-900/80 to-cyan-900/80 backdrop-blur-xl p-6 overflow-y-auto border-l border-white/10 relative custom-scrollbar">
      <div className="mb-6 flex items-center gap-2 animate-slide-up">
        <div className="relative w-8 h-8 bg-white/10 backdrop-blur-sm rounded-lg flex items-center justify-center border border-white/20">
          <Info className="w-5 h-5 text-cyan-300" />
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-400/20 to-blue-400/20 rounded-lg blur opacity-0 group-hover:opacity-100 transition-opacity"></div>
        </div>
        <h2 className="text-lg font-bold text-white drop-shadow-lg">What's Happening?</h2>
      </div>

      <div className="space-y-6">
        <div className={`animate-slide-up ${isLoaded ? 'delay-100' : ''}`}>
          <h3 className="text-2xl font-bold text-white mb-4 drop-shadow-xl">{content.title}</h3>
        </div>

        <div className="group backdrop-blur-xl bg-white/8 border border-white/15 rounded-xl p-5 shadow-xl hover:shadow-glow transition-all duration-300 hover:bg-white/12 hover:border-white/25 animate-slide-up" data-delay="200">
          <div className="flex items-start gap-3 mb-3">
            <div className="w-6 h-6 bg-white/10 backdrop-blur-sm rounded flex items-center justify-center flex-shrink-0 mt-0.5 border border-white/20 group-hover:border-cyan-400/30 transition-colors">
              <span className="text-cyan-300 font-bold text-sm">?</span>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-1 drop-shadow-sm">What is this?</h4>
              <p className="text-gray-200 leading-relaxed drop-shadow-sm">{content.what}</p>
            </div>
          </div>
        </div>

        <div className="group backdrop-blur-xl bg-white/8 border border-white/15 rounded-xl p-5 shadow-xl hover:shadow-glow transition-all duration-300 hover:bg-white/12 hover:border-white/25 animate-slide-up" data-delay="300">
          <div className="flex items-start gap-3 mb-3">
            <div className="relative w-6 h-6 bg-white/10 backdrop-blur-sm rounded flex items-center justify-center flex-shrink-0 mt-0.5 border border-white/20 group-hover:border-green-400/30 transition-colors">
              <Lightbulb className="w-4 h-4 text-green-300" />
              <div className="absolute inset-0 bg-gradient-to-r from-green-400/20 to-transparent rounded opacity-0 group-hover:opacity-100 transition-opacity blur-sm"></div>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-1 drop-shadow-sm">Why does it matter?</h4>
              <p className="text-gray-200 leading-relaxed drop-shadow-sm">{content.why}</p>
            </div>
          </div>
        </div>

        <div className="group backdrop-blur-xl bg-white/8 border border-white/15 rounded-xl p-5 shadow-xl hover:shadow-glow transition-all duration-300 hover:bg-white/12 hover:border-white/25 animate-slide-up" data-delay="400">
          <div className="flex items-start gap-3 mb-3">
            <div className="relative w-6 h-6 bg-white/10 backdrop-blur-sm rounded flex items-center justify-center flex-shrink-0 mt-0.5 border border-white/20 group-hover:border-purple-400/30 transition-colors">
              <ArrowRight className="w-4 h-4 text-purple-300" />
              <div className="absolute inset-0 bg-gradient-to-r from-purple-400/20 to-transparent rounded opacity-0 group-hover:opacity-100 transition-opacity blur-sm"></div>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-1 drop-shadow-sm">What happens next?</h4>
              <p className="text-gray-200 leading-relaxed drop-shadow-sm">{content.next}</p>
            </div>
          </div>
        </div>

        <div className="backdrop-blur-xl bg-gradient-to-r from-blue-900/80 to-cyan-900/80 rounded-xl p-5 text-white border border-blue-500/20 shadow-2xl animate-slide-up" data-delay="500">
          <h4 className="font-semibold mb-3 flex items-center gap-2 text-cyan-200">
            <Lightbulb className="w-4 h-4 text-cyan-300" />
            <span>Pro Tips</span>
          </h4>
          <ul className="space-y-2">
            {content.tips.map((tip, index) => (
              <li key={index} className="flex items-start gap-2 text-sm text-gray-200 animate-slide-up" data-delay={`${600 + index * 100}`}>
                <span className="text-cyan-300 mt-1 flex-shrink-0">•</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <style jsx>{`
        /* Custom scrollbar styles for minimal blue line */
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

        /* Existing component animation styles */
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
        [data-delay] { animation-delay: var(--delay, 0s); }
        .delay-100 { --delay: 0.1s; }
        .delay-200 { --delay: 0.2s; }
        .delay-300 { --delay: 0.3s; }
        .delay-400 { --delay: 0.4s; }
        .delay-500 { --delay: 0.5s; }
        .shadow-glow {
          box-shadow: 0 25px 50px -12px rgba(6, 182, 212, 0.4), 0 0 0 1px rgba(6, 182, 212, 0.1), 0 0 30px rgba(6, 182, 212, 0.15);
        }
      `}</style>
    </div>
  );
}