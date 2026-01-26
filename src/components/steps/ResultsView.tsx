import { CheckCircle, XCircle, BarChart3, RefreshCw, Zap, BookOpen, Swords } from 'lucide-react';
import type { ModelResult, Pipeline } from '../../types/pipeline';

interface ResultsViewProps {
  result: ModelResult | null;
  pipeline: Pipeline;
  onReset: () => void;
}

export default function ResultsView({ result, pipeline, onReset }: ResultsViewProps) {
  if (!result) return null;

  // Check if this is a comparison result
  const leaderboard = result.visualization_data?.leaderboard;
  const reasoning = result.visualization_data?.reasoning;
  const winner = result.visualization_data?.winner as any;

  // Determine what result data to show
  let displayResult = result;

  if (leaderboard && winner) {
    // Create a synthetic result object for the winner so we can reuse the standard view logic
    displayResult = {
      ...result,
      task_type: result.task_type,
      accuracy: winner.metric === 'accuracy' ? winner.score : undefined,
      r2_score: winner.metric === 'r2_score' ? winner.score : undefined,
      // If the winner's confusion matrix is missing (regression), it will be null, which is fine
      confusion_matrix: winner.confusion_matrix,
      // metrics are already top-level in result usually
      metrics: result.metrics,
      visualization_data: {
        ...result.visualization_data,
        predictions_distribution: winner.predictions_distribution,
        accuracy: winner.metric === 'accuracy' ? winner.score : undefined,
        r2_score: winner.metric === 'r2_score' ? winner.score : undefined,
      }
    } as ModelResult;
  }

  // --- STANDARD SINGLE MODEL VIEW LOGIC ---

  const isClassification = displayResult.task_type === 'classification';
  const rawMetric = displayResult.visualization_data?.accuracy ?? displayResult.accuracy ?? (displayResult.r2_score || 0);
  const displayMetric = isClassification ? rawMetric * 100 : rawMetric;

  const getScoreColor = (score: number, isClass: boolean) => {
    if (isClass) {
      if (score >= 90) return 'green';
      if (score >= 75) return 'blue';
      if (score >= 60) return 'yellow';
      return 'red';
    } else {
      if (score >= 0.85) return 'green';
      if (score >= 0.7) return 'blue';
      if (score >= 0.5) return 'yellow';
      return 'red';
    }
  };

  const metricColor = getScoreColor(displayMetric, isClassification);

  const colorStyles = {
    green: { bg: 'bg-green-500', text: 'text-green-400', border: 'border-green-500/30', glow: 'shadow-green-500/20' },
    blue: { bg: 'bg-blue-500', text: 'text-blue-400', border: 'border-blue-500/30', glow: 'shadow-blue-500/20' },
    yellow: { bg: 'bg-yellow-500', text: 'text-yellow-400', border: 'border-yellow-500/30', glow: 'shadow-yellow-500/20' },
    red: { bg: 'bg-red-500', text: 'text-red-400', border: 'border-red-500/30', glow: 'shadow-red-500/20' },
  };

  const style = colorStyles[metricColor as keyof typeof colorStyles];

  const getPlainEnglishVerdict = () => {
    if (isClassification) {
      if (displayMetric >= 90) return "Incredible! Your model is almost essentially perfect.";
      if (displayMetric >= 80) return "Great job! This model is very reliable.";
      if (displayMetric >= 60) return "Not bad! It gets most predictions right, but could be better.";
      return "It's a start! The model is guessing a lot, but we can improve it.";
    } else {
      if (displayMetric >= 0.8) return "Excellent! It understands the patterns in your data very well.";
      if (displayMetric >= 0.6) return "Good. It sees the general trend, but misses some details.";
      return "Tricky data. The model is struggling to find a clear pattern.";
    }
  };

  let correctCount = 0;
  let incorrectCount = 0;
  if (isClassification && displayResult.confusion_matrix) {
    const cm = displayResult.confusion_matrix;
    for (let i = 0; i < cm.length; i++) {
      for (let j = 0; j < cm[i].length; j++) {
        if (i === j) correctCount += cm[i][j];
        else incorrectCount += cm[i][j];
      }
    }
  }

  return (
    <div className="space-y-8 pb-10">

      {/* --- INSPECT: BATTLE MODE HEADER (Only if comparison) --- */}
      {leaderboard && winner && (
        <div className="animate-slide-up">
          <div className="relative overflow-hidden group backdrop-blur-xl bg-gradient-to-br from-indigo-900/30 to-purple-900/30 border border-indigo-500/30 rounded-3xl p-8 mb-8 shadow-2xl">
            <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/10 rounded-full blur-[80px] pointer-events-none"></div>

            <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
              <div>
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-500/20 border border-purple-500/30 text-purple-300 text-sm font-bold uppercase tracking-wide mb-3">
                  <Swords className="w-4 h-4" />
                  <span>Auto-Compare Results</span>
                </div>
                <h2 className="text-3xl font-black text-white mb-2">
                  🏆 <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-amber-500">{winner.name}</span> is the winner!
                </h2>
                <p className="text-gray-300 max-w-xl text-lg leading-relaxed">
                  {reasoning}
                </p>
              </div>

              {/* Mini Leaderboard */}
              <div className="flex gap-4">
                {leaderboard.map((model: any, idx: number) => {
                  const isWin = idx === 0;
                  return (
                    <div key={model.name} className={`flex flex-col items-center p-4 rounded-xl border ${isWin ? 'bg-yellow-500/10 border-yellow-500/30' : 'bg-white/5 border-white/10 opacity-70'}`}>
                      <span className={`text-2xl font-black ${isWin ? 'text-yellow-400' : 'text-gray-400'}`}>
                        {(model.score * (model.metric === 'accuracy' ? 100 : 1)).toFixed(1)}%
                      </span>
                      <span className="text-xs text-gray-400 uppercase font-bold mt-1 text-center max-w-[80px] leading-tight">{model.name.replace(' Regression', '').replace(' Classifier', '')}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 mb-8">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
            <span className="text-gray-500 text-sm font-medium uppercase tracking-widest">Detailed Performance for {winner.name}</span>
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          </div>
        </div>
      )}

      {/* 2. HERO SCORE CARD (PREMIUM) */}
      <div className={`relative overflow-hidden group backdrop-blur-3xl bg-gradient-to-br from-gray-900/90 via-gray-900/80 to-indigo-900/40 border border-white/10 rounded-[2.5rem] p-8 md:p-12 shadow-2xl transition-all duration-500 hover:border-cyan-400/30 hover:shadow-cyan-500/10 animate-slide-up delay-100`}>
        {/* Background glow effect */}
        <div className={`absolute -top-20 -right-20 w-80 h-80 ${style.bg} blur-[120px] opacity-20 rounded-full pointer-events-none group-hover:opacity-30 transition-opacity duration-700`}></div>
        <div className={`absolute bottom-0 left-0 w-64 h-64 bg-blue-600 blur-[100px] opacity-10 rounded-full pointer-events-none group-hover:opacity-20 transition-opacity duration-700`}></div>

        <div className="flex flex-col md:flex-row gap-8 md:gap-16 items-center relative z-10">
          {/* Left: The Score */}
          <div className="flex-shrink-0 text-center md:text-left">
            <p className="text-gray-400 font-medium uppercase tracking-widest text-xs mb-3">{isClassification ? 'Accuracy Score' : 'R² Fitness Score'}</p>
            <div className={`text-7xl md:text-9xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-400 drop-shadow-2xl tracking-tighter`}>
              {displayMetric.toFixed(1)}{isClassification && <span className="text-4xl md:text-5xl font-bold text-gray-500">%</span>}
            </div>
            <div className={`inline-flex items-center gap-2.5 px-5 py-2 rounded-full bg-white/5 border ${style.border} mt-6 backdrop-blur-md shadow-lg hover:bg-white/10 transition-colors`}>
              <div className={`w-2.5 h-2.5 rounded-full ${style.bg} animate-pulse shadow-[0_0_10px_currentColor]`}></div>
              <span className={`text-sm font-bold ${style.text} tracking-wide`}>{getPlainEnglishVerdict()}</span>
            </div>
          </div>

          {/* Right: The Breakdown (Visual Analogy) */}
          <div className="flex-1 w-full bg-black/20 backdrop-blur-md rounded-3xl p-6 md:p-8 border border-white/5 hover:border-white/10 transition-colors shadow-inner flex flex-col justify-center">
            <h3 className="text-white font-bold text-lg flex items-center gap-2 mb-6">
              <BookOpen className="w-5 h-5 text-cyan-400" />
              <span className="tracking-wide">Expert Analysis</span>
            </h3>

            {isClassification ? (
              <div className="space-y-8">
                <p className="text-gray-300 leading-relaxed text-lg font-light">
                  We validated your model against <strong>{displayResult.metrics?.test_size || 0}</strong> unseen examples. Ideally, we want to see as much green as possible below.
                </p>

                {/* Visual Bar for Correct/Incorrect */}
                <div className="space-y-3">
                  <div className="flex justify-between text-sm uppercase tracking-widest font-bold">
                    <span className="text-emerald-400 flex items-center gap-2"><CheckCircle className="w-4 h-4" /> {correctCount} Correct</span>
                    <span className="text-rose-400 flex items-center gap-2"><XCircle className="w-4 h-4" /> {incorrectCount} Mistakes</span>
                  </div>
                  <div className="h-6 bg-gray-900/50 rounded-full overflow-hidden flex border border-white/5 p-1 shadow-inner ring-1 ring-white/5">
                    <div style={{ width: `${displayMetric}%` }} className="bg-gradient-to-r from-emerald-500 to-green-400 h-full rounded-l-full shadow-[0_0_20px_rgba(16,185,129,0.4)] relative group-hover:brightness-110 transition-all"></div>
                    <div style={{ width: `${100 - displayMetric}%` }} className="bg-gradient-to-r from-rose-500 to-red-600 h-full rounded-r-full relative group-hover:brightness-110 transition-all"></div>
                  </div>
                  <p className="text-sm text-gray-400/80 mt-2 font-light">
                    Your model makes correct predictions <strong>{displayMetric.toFixed(1)}%</strong> of the time.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <p className="text-gray-300 leading-relaxed text-lg font-light">
                  We compared the model predictions to <strong>{displayResult.metrics?.test_size || 0}</strong> real values.
                  A score of <strong>{displayMetric.toFixed(2)}</strong> means it captures the underlying pattern well.
                </p>
                <div className="p-5 bg-blue-500/10 border border-blue-500/20 rounded-2xl backdrop-blur-sm">
                  <div className="flex items-center gap-4 text-sm text-blue-100">
                    <div className="flex flex-col items-center">
                      <span className="text-2xl font-bold">1.0</span>
                      <span className="text-xs opacity-60 uppercase">Perfect</span>
                    </div>
                    <div className="h-px flex-1 bg-gradient-to-r from-blue-500/50 to-blue-500/20"></div>
                    <div className="flex flex-col items-center">
                      <span className="text-2xl font-bold opacity-50">0.0</span>
                      <span className="text-xs opacity-40 uppercase">Random</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3. UNDERSTANDING THE DATA SECTIONS (PREMIUM) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-slide-up delay-200">

        {/* Card A */}
        <div className="group relative bg-gray-900/40 backdrop-blur-2xl border border-white/10 rounded-[2rem] p-8 hover:border-cyan-400/30 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-5 mb-8">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center text-purple-400 border border-purple-500/20 shadow-lg shadow-purple-900/20">
                <BookOpen className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white tracking-tight">Data Split Strategy</h3>
                <p className="text-xs text-purple-300 font-bold uppercase tracking-widest mt-1">Study vs Exam</p>
              </div>
            </div>

            <div className="flex items-center gap-2 mb-4">
              <div className="relative flex-1 h-3 bg-gray-800 rounded-full overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-indigo-600 w-[80%] shadow-[0_0_15px_rgba(147,51,234,0.5)]"></div>
              </div>
              <div className="relative w-[50px] h-3 bg-gray-800 rounded-full overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-blue-500 w-full shadow-[0_0_15px_rgba(6,182,212,0.5)]"></div>
              </div>
            </div>

            <div className="flex justify-between items-center text-sm">
              <div className="flex flex-col">
                <span className="text-gray-400 text-xs uppercase mb-1">Studied</span>
                <span className="text-white font-bold text-lg">{displayResult.metrics?.train_size || 0} <span className="text-gray-500 text-sm font-normal">rows</span></span>
              </div>
              <div className="flex flex-col text-right">
                <span className="text-gray-400 text-xs uppercase mb-1">Tested</span>
                <span className="text-white font-bold text-lg">{displayResult.metrics?.test_size || 0} <span className="text-gray-500 text-sm font-normal">rows</span></span>
              </div>
            </div>
          </div>
        </div>

        {/* Card B */}
        <div className="group relative bg-gray-900/40 backdrop-blur-2xl border border-white/10 rounded-[2rem] p-8 hover:border-orange-400/30 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-5 mb-8">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-500/20 to-red-500/20 flex items-center justify-center text-orange-400 border border-orange-500/20 shadow-lg shadow-orange-900/20">
                <BarChart3 className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white tracking-tight">Prediction Balance</h3>
                <p className="text-xs text-orange-300 font-bold uppercase tracking-widest mt-1">Outcome Distribution</p>
              </div>
            </div>

            {displayResult.visualization_data?.predictions_distribution && Object.keys(displayResult.visualization_data.predictions_distribution).length > 0 ? (
              <div className="space-y-5">
                {Object.entries(displayResult.visualization_data.predictions_distribution).map(([label, count]) => (
                  <div key={label} className="relative group/bar">
                    <div className="flex justify-between text-sm mb-2 z-10 relative">
                      <span className="text-white font-semibold tracking-wide">{label}</span>
                      <span className="text-white text-xs bg-white/10 px-2.5 py-1 rounded-md font-mono">{count as number}</span>
                    </div>
                    <div className="h-2.5 bg-gray-800/50 rounded-full overflow-hidden relative">
                      <div style={{ width: `${(count as number) / displayResult.metrics!.test_size * 100}%` }} className="h-full bg-gradient-to-r from-orange-500 to-amber-500 rounded-full shadow-[0_0_10px_rgba(249,115,22,0.4)] group-hover/bar:brightness-125 transition-all duration-300"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-center h-24 border border-dashed border-white/10 rounded-xl bg-white/5">
                <p className="text-gray-500 text-sm">Not available</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 4. ACTIONABLE ADVICE (PREMIUM) */}
      <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 to-slate-800 border border-white/10 rounded-[2.5rem] p-10 animate-slide-up delay-300 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 blur-[100px] rounded-full pointer-events-none mix-blend-screen"></div>

        <div className="flex flex-col lg:flex-row items-stretch gap-10 relative z-10">
          <div className="lg:w-1/3 flex flex-col justify-between">
            <div>
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-xl shadow-cyan-500/20 mb-6">
                <Zap className="w-8 h-8" />
              </div>
              <h3 className="text-3xl font-bold text-white mb-4 leading-tight">Can we do better?</h3>
              <p className="text-gray-400 text-lg leading-relaxed">
                Machine learning is about experimentation. Try these professional strategies to improve your score.
              </p>
            </div>
          </div>

          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              { title: "More Data", desc: "Upload a larger dataset. More examples help the model generalize.", color: "cyan" },
              { title: "Switch Model", desc: "Try a different algorithm (e.g. Decision Tree vs Regression).", color: "purple" },
              { title: "Feature Check", desc: "Remove ID columns or names that don't predict the outcome.", color: "green" }
            ].map((item, i) => (
              <div key={i} className={`group bg-white/5 hover:bg-white/10 rounded-2xl p-6 border border-white/5 hover:border-${item.color}-400/30 transition-all duration-300 hover:-translate-y-1`}>
                <span className={`text-${item.color}-400 font-bold text-xs uppercase tracking-widest mb-3 block opacity-80`}>Strategy 0{i + 1}</span>
                <h4 className="text-white font-bold text-lg mb-2">{item.title}</h4>
                <p className="text-sm text-gray-400 leading-relaxed group-hover:text-gray-300 transition-colors">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 5. RESTART ACTION */}
      <div className="flex justify-center pt-8 animate-slide-up delay-500">
        <button
          onClick={onReset}
          className="group relative flex items-center gap-3 px-8 py-4 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 rounded-xl transition-all duration-300 hover:scale-105 active:scale-95"
        >
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center text-white group-hover:rotate-180 transition-transform duration-500">
            <RefreshCw className="w-5 h-5" />
          </div>
          <div className="text-left">
            <span className="block text-white font-bold text-sm">Start New Pipeline</span>
            <span className="block text-gray-400 text-xs">Clear all data and start fresh</span>
          </div>
        </button>
      </div>

    </div>
  );
}