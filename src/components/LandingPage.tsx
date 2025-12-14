import { Sparkles, ArrowRight, Database, Settings, Brain, BarChart3 } from 'lucide-react';
import { useState, useEffect } from 'react';

interface LandingPageProps {
  onStart: () => void;
}

export default function LandingPage({ onStart }: LandingPageProps) {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-800 to-cyan-600 flex flex-col relative overflow-hidden">
      {/* Enhanced cosmic particles background */}
      <div className="absolute inset-0 opacity-15">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-cyan-300/25 via-transparent to-transparent animate-pulse"></div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=%2260%22 height=%2260%22 viewBox=%220 0 60 60%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cg fill=%22none%22 fill-rule=%22evenodd%22%3E%3Cg fill=%22%23ffffff%22 fill-opacity=%220.08%22%3E%3Ccircle cx=%2230%22 cy=%2230%22 r=%221%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] animate-twinkle"></div>
      </div>
      
      <header className="pt-8 px-6 relative z-10">
        <div className="max-w-6xl mx-auto flex items-center gap-2">
          <div className="relative">
            <Brain className="w-8 h-8 text-cyan-300 drop-shadow-xl" />
            <div className="absolute -inset-1 bg-gradient-to-r from-cyan-300/30 to-blue-300/30 rounded-full blur animate-pulse"></div>
          </div>
          <span className="text-2xl font-bold text-white drop-shadow-xl tracking-tight">ML Builder</span>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 py-12 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          <div className={`group inline-flex items-center gap-2 px-4 py-2 backdrop-blur-xl bg-white/8 border border-white/20 rounded-full text-cyan-200 text-sm font-medium mb-6 transition-all duration-500 ease-out hover:bg-white/15 hover:border-white/30 hover:scale-105 hover:shadow-glow ${isLoaded ? 'animate-slide-up' : ''}`}>
            <Sparkles className="w-4 h-4 text-cyan-300 group-hover:text-cyan-200 transition-all duration-300" />
            <span>No coding required</span>
          </div>

          <h1 className={`text-5xl md:text-6xl font-bold text-white mb-6 leading-tight drop-shadow-2xl tracking-tight ${isLoaded ? 'animate-slide-up delay-100' : ''}`}>
            Build a Machine Learning Model{' '}
            <span className="bg-gradient-to-r from-cyan-300 via-blue-300 to-indigo-300 bg-clip-text text-transparent drop-shadow-xl">
              Without Writing Code
            </span>
          </h1>

          <p className={`text-xl text-gray-200 mb-12 max-w-2xl mx-auto leading-relaxed drop-shadow-sm ${isLoaded ? 'animate-slide-up delay-200' : ''}`}>
            Upload data → preprocess → train → see results
            <br />
            <span className="text-base text-gray-300">
              Learn machine learning step-by-step with visual guidance
            </span>
          </p>

          <button
            onClick={onStart}
            className="group relative inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-500 hover:to-blue-600 text-white text-lg font-semibold rounded-2xl transition-all duration-500 ease-out shadow-2xl hover:shadow-glow border border-cyan-400/30 backdrop-blur-sm transform hover:scale-105 hover:-translate-y-1 active:scale-95 active:shadow-xl overflow-hidden"
          >
            <span>Start Building Pipeline</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300 ease-out" />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -skew-x-12 transform -translate-x-40 group-hover:translate-x-40 transition-transform duration-1000 ease-out opacity-0 group-hover:opacity-100"></div>
          </button>

          <div className="mt-20 grid grid-cols-1 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
            {/* Card 1: Upload Data */}
            <div 
              className={`group flex flex-col items-center gap-3 p-6 backdrop-blur-xl bg-white/8 border border-white/20 rounded-2xl shadow-xl hover:shadow-glow transition-all duration-700 ease-out hover:bg-white/15 hover:border-cyan-400/40 hover:-translate-y-3 hover:scale-105 active:scale-95 cursor-pointer relative overflow-hidden ${isLoaded ? 'animate-slide-up delay-0' : ''}`}
            >
              <div className="relative">
                <div className="w-12 h-12 bg-white/8 backdrop-blur-sm rounded-xl flex items-center justify-center group-hover:bg-cyan-500/15 transition-all duration-500 ease-out border border-white/20 group-hover:border-cyan-400/40">
                  <Database className="w-6 h-6 text-cyan-300 group-hover:text-cyan-200 transition-all duration-500 ease-out drop-shadow-lg" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-400/30 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-sm"></div>
              </div>
              <h3 className="font-semibold text-white text-lg transition-all duration-300 ease-out group-hover:text-cyan-300">Upload Data</h3>
              <p className="text-sm text-gray-200 text-center transition-all duration-300 ease-out">CSV or Excel files</p>
            </div>

            {/* Card 2: Preprocess */}
            <div 
              className={`group flex flex-col items-center gap-3 p-6 backdrop-blur-xl bg-white/8 border border-white/20 rounded-2xl shadow-xl hover:shadow-glow transition-all duration-700 ease-out hover:bg-white/15 hover:border-blue-400/40 hover:-translate-y-3 hover:scale-105 active:scale-95 cursor-pointer relative overflow-hidden ${isLoaded ? 'animate-slide-up delay-100' : ''}`}
            >
              <div className="relative">
                <div className="w-12 h-12 bg-white/8 backdrop-blur-sm rounded-xl flex items-center justify-center group-hover:bg-blue-500/15 transition-all duration-500 ease-out border border-white/20 group-hover:border-blue-400/40">
                  <Settings className="w-6 h-6 text-blue-300 group-hover:text-blue-200 transition-all duration-500 ease-out drop-shadow-lg" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-r from-blue-400/30 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-sm"></div>
              </div>
              <h3 className="font-semibold text-white text-lg transition-all duration-300 ease-out group-hover:text-blue-300">Preprocess</h3>
              <p className="text-sm text-gray-200 text-center transition-all duration-300 ease-out">Clean & prepare</p>
            </div>

            {/* Card 3: Train Model */}
            <div 
              className={`group flex flex-col items-center gap-3 p-6 backdrop-blur-xl bg-white/8 border border-white/20 rounded-2xl shadow-xl hover:shadow-glow transition-all duration-700 ease-out hover:bg-white/15 hover:border-purple-400/40 hover:-translate-y-3 hover:scale-105 active:scale-95 cursor-pointer relative overflow-hidden ${isLoaded ? 'animate-slide-up delay-200' : ''}`}
            >
              <div className="relative">
                <div className="w-12 h-12 bg-white/8 backdrop-blur-sm rounded-xl flex items-center justify-center group-hover:bg-purple-500/15 transition-all duration-500 ease-out border border-white/20 group-hover:border-purple-400/40">
                  <Brain className="w-6 h-6 text-purple-300 group-hover:text-purple-200 transition-all duration-500 ease-out drop-shadow-lg" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-r from-purple-400/30 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-sm"></div>
              </div>
              <h3 className="font-semibold text-white text-lg transition-all duration-300 ease-out group-hover:text-purple-300">Train Model</h3>
              <p className="text-sm text-gray-200 text-center transition-all duration-300 ease-out">Choose algorithm</p>
            </div>

            {/* Card 4: See Results */}
            <div 
              className={`group flex flex-col items-center gap-3 p-6 backdrop-blur-xl bg-white/8 border border-white/20 rounded-2xl shadow-xl hover:shadow-glow transition-all duration-700 ease-out hover:bg-white/15 hover:border-orange-400/40 hover:-translate-y-3 hover:scale-105 active:scale-95 cursor-pointer relative overflow-hidden ${isLoaded ? 'animate-slide-up delay-300' : ''}`}
            >
              <div className="relative">
                <div className="w-12 h-12 bg-white/8 backdrop-blur-sm rounded-xl flex items-center justify-center group-hover:bg-orange-500/15 transition-all duration-500 ease-out border border-white/20 group-hover:border-orange-400/40">
                  <BarChart3 className="w-6 h-6 text-orange-300 group-hover:text-orange-200 transition-all duration-500 ease-out drop-shadow-lg" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-r from-orange-400/30 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-sm"></div>
              </div>
              <h3 className="font-semibold text-white text-lg transition-all duration-300 ease-out group-hover:text-orange-300">See Results</h3>
              <p className="text-sm text-gray-200 text-center transition-all duration-300 ease-out">Visualize accuracy</p>
            </div>
          </div>
        </div>
      </main>

      <footer className="pb-8 px-6 text-center text-sm text-gray-300 relative z-10">
        Built for absolute beginners • Learn by doing
      </footer>

      <style jsx>{`
        @keyframes slide-up {
          from { 
            opacity: 0; 
            transform: translateY(30px); 
          }
          to { 
            opacity: 1; 
            transform: translateY(0); 
          }
        }
        .animate-slide-up {
          animation: slide-up 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
        }
        .delay-0 { animation-delay: 0s; }
        .delay-100 { animation-delay: 0.1s; }
        .delay-200 { animation-delay: 0.2s; }
        .delay-300 { animation-delay: 0.3s; }
        .animate-twinkle {
          animation: twinkle 4s ease-in-out infinite;
        }
        @keyframes twinkle {
          0%, 100% { opacity: 0.15; transform: scale(1); }
          50% { opacity: 0.4; transform: scale(1.1); }
        }
        .shadow-glow {
          box-shadow: 0 25px 50px -12px rgba(6, 182, 212, 0.4), 0 0 0 1px rgba(6, 182, 212, 0.1), 0 0 30px rgba(6, 182, 212, 0.15);
        }
      `}</style>
    </div>
  );
}