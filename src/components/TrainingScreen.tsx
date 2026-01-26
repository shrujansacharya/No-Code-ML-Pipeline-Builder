import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Database, Settings, Zap, CheckCircle2 } from 'lucide-react';

const steps = [
    { text: "Initializing pipeline...", icon: Zap },
    { text: "Preprocessing dataset...", icon: Database },
    { text: "Training model...", icon: Brain },
    { text: "Optimizing parameters...", icon: Settings },
    { text: "Validating results...", icon: CheckCircle2 },
];

export default function TrainingScreen() {
    const [currentStep, setCurrentStep] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentStep((prev) => (prev + 1) % steps.length);
        }, 2000); // Change text every 2 seconds

        return () => clearInterval(interval);
    }, []);

    const CurrentIcon = steps[currentStep].icon;

    return (
        <div className="flex flex-col items-center justify-center h-full w-full min-h-[400px] relative overflow-hidden">
            {/* Background Ambience */}
            <div className="absolute inset-0 bg-gray-900/50 backdrop-blur-sm z-0"></div>

            {/* Central Rotating Rings */}
            <div className="relative z-10 w-64 h-64 flex items-center justify-center">
                {/* Outer Ring */}
                <motion.div
                    className="absolute inset-0 border-4 border-transparent border-t-cyan-500/50 border-r-blue-500/50 rounded-full"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                />

                {/* Middle Ring (Reverse) */}
                <motion.div
                    className="absolute inset-4 border-4 border-transparent border-b-purple-500/50 border-l-pink-500/50 rounded-full"
                    animate={{ rotate: -360 }}
                    transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
                />

                {/* Inner Ring (Pulse) */}
                <motion.div
                    className="absolute inset-8 border-2 border-emerald-500/30 rounded-full"
                    animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.6, 0.3] }}
                    transition={{ duration: 2, repeat: Infinity }}
                />

                {/* Center Icon with Transition */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentStep}
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.5, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="relative z-20"
                    >
                        <div className="p-4 bg-gray-800 rounded-2xl border border-white/10 shadow-2xl shadow-cyan-500/20">
                            <CurrentIcon className="w-10 h-10 text-white" />
                        </div>
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Text Animation */}
            <div className="relative z-10 mt-12 h-16 text-center">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentStep}
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -20, opacity: 0 }}
                        transition={{ duration: 0.4 }}
                        className="flex flex-col items-center gap-2"
                    >
                        <h3 className="text-2xl font-bold text-white tracking-wide">
                            {steps[currentStep].text}
                        </h3>
                        <div className="flex gap-1">
                            <span className="w-2 h-2 rounded-full bg-cyan-500 animate-bounce delay-0"></span>
                            <span className="w-2 h-2 rounded-full bg-cyan-500 animate-bounce delay-100"></span>
                            <span className="w-2 h-2 rounded-full bg-cyan-500 animate-bounce delay-200"></span>
                        </div>
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Progress Bar (Fake) */}
            <div className="relative z-10 mt-8 w-64 h-1 bg-gray-800 rounded-full overflow-hidden">
                <motion.div
                    className="h-full bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500"
                    animate={{ x: ["-100%", "100%"] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                />
            </div>

        </div>
    );
}
