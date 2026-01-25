import { Bot, CheckCircle } from 'lucide-react';

interface AIInsightsProps {
    insights: {
        missing_values: Record<string, number>;
        duplicate_rows: number;
        dataset_health: string;
        messages: string[];
    };
}

export default function AIInsights({ insights }: AIInsightsProps) {
    if (!insights) return null;

    return (
        <div className="mt-8 relative overflow-hidden group backdrop-blur-xl bg-gradient-to-br from-indigo-900/30 to-purple-900/30 border border-indigo-500/30 rounded-2xl p-6 shadow-2xl animate-slide-up">
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-purple-500/20 rounded-full blur-3xl pointer-events-none"></div>
            <div className="flex flex-col md:flex-row items-start gap-4/6 md:gap-6 relative z-10">
                <div className="w-14 h-14 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-2xl flex items-center justify-center border border-indigo-500/30 shadow-lg shrink-0">
                    <Bot className="w-7 h-7 text-indigo-300" />
                </div>
                <div className="flex-1 w-full">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                        <div>
                            <h3 className="text-xl font-bold text-white flex items-center gap-2 mb-1">
                                AI Data Consultant
                            </h3>
                            <p className="text-indigo-200/60 text-sm">Automated analysis of your dataset quality</p>
                        </div>
                        <div className="flex gap-2">
                            <span className="px-3 py-1 bg-indigo-500/20 border border-indigo-500/30 rounded-full text-indigo-300 text-xs font-semibold tracking-wide uppercase">
                                AI Powered
                            </span>
                        </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3 mb-6">
                        <InsightBadge label="Health" value={insights.dataset_health} color={insights.dataset_health === 'Good' ? 'green' : 'yellow'} />
                        <InsightBadge label="Duplicates" value={insights.duplicate_rows} color={insights.duplicate_rows === 0 ? 'green' : 'red'} />
                        <InsightBadge label="Missing Cols" value={Object.keys(insights.missing_values).length} color={Object.keys(insights.missing_values).length === 0 ? 'green' : 'orange'} />
                    </div>

                    <div className="space-y-3">
                        {insights.messages.map((msg, i) => (
                            <div key={i} className="flex items-start gap-3 p-3 bg-black/20 rounded-xl border border-white/5 hover:border-indigo-400/30 transition-colors">
                                <div className="mt-1 w-1.5 h-1.5 rounded-full bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.5)]"></div>
                                <p className="text-sm text-gray-200 leading-relaxed font-medium">{msg}</p>
                            </div>
                        ))}
                        {insights.messages.length === 0 && (
                            <div className="flex items-center gap-3 text-green-400 bg-green-900/10 p-4 rounded-xl border border-green-500/20">
                                <CheckCircle className="w-5 h-5" />
                                <span className="text-sm font-medium">Your data looks pristine! No issues detected.</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

function InsightBadge({ label, value, color }: any) {
    const colors: Record<string, string> = {
        green: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
        yellow: "bg-amber-500/10 text-amber-300 border-amber-500/20",
        red: "bg-rose-500/10 text-rose-300 border-rose-500/20",
        orange: "bg-orange-500/10 text-orange-300 border-orange-500/20",
    };
    return (
        <div className={`flex flex-col items-center justify-center p-3 rounded-xl border ${colors[color] || colors.green} backdrop-blur-md`}>
            <span className="text-[10px] uppercase tracking-widest font-bold opacity-70 mb-1">{label}</span>
            <span className="font-bold text-lg">{value}</span>
        </div>
    );
}
