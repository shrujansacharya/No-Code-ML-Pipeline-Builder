import { Sparkles, ArrowRight, Database, Settings, Brain, BarChart3, ChevronRight, Layers } from 'lucide-react';
import { useState, useEffect } from 'react';

interface LandingPageProps {
  onStart: () => void;
}

export default function LandingPage({ onStart }: LandingPageProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-white selection:bg-cyan-500/30 overflow-hidden relative font-sans">

      {/* --- BACKGROUND EFFECTS --- */}
      <div className="fixed inset-0 pointer-events-none">
        {/* Main large glow */}
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-blue-600/20 rounded-full blur-[120px] animate-pulse-slow"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-purple-600/20 rounded-full blur-[120px] animate-pulse-slow delay-1000"></div>

        {/* Grid pattern overlay */}
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-150 contrast-150 mix-blend-overlay"></div>
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_0%,black_70%,transparent_100%)]"></div>
      </div>

      {/* --- HEADER --- */}
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 border-b ${scrolled ? 'bg-slate-950/80 backdrop-blur-xl border-white/10 py-4' : 'bg-transparent border-transparent py-6'}`}>
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative group cursor-pointer">
              <div className="absolute -inset-1 bg-gradient-to-r from-cyan-400 to-blue-600 rounded-full blur opacity-40 group-hover:opacity-75 transition duration-500"></div>
              <div className="relative w-10 h-10 bg-slate-900 rounded-full flex items-center justify-center border border-white/10 group-hover:bg-slate-800 transition-colors">
                <Brain className="w-5 h-5 text-cyan-400" />
              </div>
            </div>
            <span className="font-bold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
              NoCode ML
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-400">
            <span className="hover:text-white transition-colors cursor-pointer">Features</span>
            <span className="hover:text-white transition-colors cursor-pointer">How it Works</span>
            <span className="hover:text-white transition-colors cursor-pointer">Showcase</span>
            <button
              onClick={onStart}
              className="px-5 py-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 text-white transition-all active:scale-95"
            >
              Get Started
            </button>
          </nav>
        </div>
      </header>

      {/* --- HERO SECTION --- */}
      <main className="relative z-10 pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto flex flex-col items-center text-center">

          {/* Badge */}
          <div className={`mb-8 inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 backdrop-blur-md text-cyan-300 text-sm font-medium shadow-[0_0_20px_-5px_rgba(34,211,238,0.3)] transition-all duration-700 transform ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}>
            <Sparkles className="w-4 h-4" />
            <span>AI for Everyone. No Python needed.</span>
          </div>

          {/* Heading */}
          <h1 className={`max-w-5xl text-5xl md:text-7xl lg:text-8xl font-black tracking-tighter mb-8 transition-all duration-700 delay-100 transform ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}>
            <span className="block text-white mb-2">Train Custom AI Models</span>
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 pb-4">
              Without Writing Code
            </span>
          </h1>

          {/* Subheading */}
          <p className={`max-w-2xl text-lg md:text-xl text-gray-400 mb-12 leading-relaxed transition-all duration-700 delay-200 transform ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}>
            The complete platform to upload data, train machine learning algorithms, and visualizes results. No engineering degree required.
          </p>

          {/* CTA Buttons */}
          <div className={`flex flex-col sm:flex-row items-center gap-4 mb-24 transition-all duration-700 delay-300 transform ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}>
            <button
              onClick={onStart}
              className="group relative px-8 py-4 bg-white text-slate-950 text-lg font-bold rounded-full hover:shadow-[0_0_40px_-5px_rgba(255,255,255,0.5)] transition-all duration-300 hover:scale-105 active:scale-95"
            >
              <span className="relative z-10 flex items-center gap-2">
                Start Building Now
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </span>
            </button>
            <button className="px-8 py-4 rounded-full border border-white/10 hover:bg-white/5 text-white font-medium transition-all hover:scale-105 active:scale-95 flex items-center gap-2">
              <span>Watch Demo</span>
              <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center">
                <ChevronRight className="w-3 h-3" />
              </div>
            </button>
          </div>

          {/* --- FEATURE CARDS (Horizontal Scroll / Grid) --- */}
          <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full transition-all duration-1000 delay-500 transform ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-12 opacity-0'}`}>

            <FeatureCard
              icon={<Database className="w-6 h-6 text-cyan-400" />}
              title="1. Upload Data"
              desc="Drop your CSV or Excel files. We handle the cleaning automatically."
              color="cyan"
              delay="0"
            />
            <FeatureCard
              icon={<Settings className="w-6 h-6 text-blue-400" />}
              title="2. Configure"
              desc="Select your target and let our smart engine suggest settings."
              color="blue"
              delay="100"
            />
            <FeatureCard
              icon={<Brain className="w-6 h-6 text-purple-400" />}
              title="3. Train Model"
              desc="Watch as advanced algorithms learn from your data usage pattern."
              color="purple"
              delay="200"
            />
            <FeatureCard
              icon={<BarChart3 className="w-6 h-6 text-pink-400" />}
              title="4. Vizualize"
              desc="Get beautiful, easy-to-understand reports on performance."
              color="pink"
              delay="300"
            />

          </div>
        </div>
      </main>

      {/* --- FOOTER --- */}
      <footer className="border-t border-white/5 py-12 bg-slate-950 relative z-10">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-10">

          {/* Brand Column */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                <Layers className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-xl text-white tracking-tight">ML Pipeline Builder</span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed max-w-sm mb-6">
              Empowering developers and data scientists to build, visualize, and compare machine learning models without writing complex code.
            </p>
            <p className="text-gray-600 text-xs">
              © 2024 ML Pipeline Builder. All rights reserved.
            </p>
          </div>

          {/* Contact Column */}
          <div>
            <h4 className="text-white font-bold mb-6">Contact & Support</h4>
            <ul className="space-y-4">
              <li>
                <a href="mailto:acharyashrujan1@gmail.com" className="group flex items-center gap-3 text-gray-400 hover:text-cyan-400 transition-colors">
                  <span className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-cyan-500/10 transition-colors">
                    @
                  </span>
                  <span className="text-sm">acharyashrujan1@gmail.com</span>
                </a>
              </li>

              <li>
                <a href="#" className="group flex items-center gap-3 text-gray-400 hover:text-cyan-400 transition-colors">
                  <span className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-cyan-500/10 transition-colors">
                    💬
                  </span>
                  <span className="text-sm">Live Support Chat</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Resources Column */}
          <div>
            <h4 className="text-white font-bold mb-6">Resources</h4>
            <ul className="space-y-4 text-sm text-gray-400">
              <li><a href="#" className="hover:text-cyan-400 transition-colors">Documentation</a></li>
              <li><a href="#" className="hover:text-cyan-400 transition-colors">API Reference</a></li>
              <li><a href="#" className="hover:text-cyan-400 transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-cyan-400 transition-colors">Terms of Service</a></li>
            </ul>
          </div>

        </div>
      </footer>
    </div>
  );
}

// --- SUB COMPONENTS ---

export function FeatureCard({ icon, title, desc, color, delay }: { icon: any, title: string, desc: string, color: string, delay: string }) {
  const colorStyles: Record<string, string> = {
    cyan: "group-hover:border-cyan-500/50 group-hover:shadow-cyan-500/20",
    blue: "group-hover:border-blue-500/50 group-hover:shadow-blue-500/20",
    purple: "group-hover:border-purple-500/50 group-hover:shadow-purple-500/20",
    pink: "group-hover:border-pink-500/50 group-hover:shadow-pink-500/20",
  };

  return (
    <div
      className={`group relative p-8 h-full bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-3xl hover:-translate-y-2 transition-all duration-500 ${colorStyles[color]} hover:shadow-2xl overflow-hidden`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      <div className={`absolute top-0 right-0 w-32 h-32 bg-${color}-500/10 rounded-full blur-[50px] pointer-events-none group-hover:bg-${color}-500/20 transition-all duration-500`}></div>

      <div className="relative z-10 flex flex-col items-start h-full">
        <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-6 shadow-inner group-hover:scale-110 transition-transform duration-500">
          {icon}
        </div>
        <h3 className="text-xl font-bold text-white mb-3 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-gray-400 transition-all">
          {title}
        </h3>
        <p className="text-gray-400 text-sm leading-relaxed mb-4 flex-1">
          {desc}
        </p>
        <div className={`w-full h-1 bg-gray-800 rounded-full overflow-hidden mt-auto`}>
          <div className={`h-full bg-${color}-500 w-0 group-hover:w-full transition-all duration-700 ease-out`}></div>
        </div>
      </div>
    </div>
  )
}
