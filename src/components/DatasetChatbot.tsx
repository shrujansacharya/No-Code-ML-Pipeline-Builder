import { useState, useRef, useEffect } from 'react';
import { X, Send, Bot, Loader2, Database } from 'lucide-react';

interface DatasetChatbotProps {
    datasetName: string;
    datasetJson: string; // The full JSON string of the dataset
    isOpen: boolean;
    onClose: () => void;
    triggerInitialSummary?: boolean;
}

interface Message {
    role: 'user' | 'bot';
    content: string;
}

export default function DatasetChatbot({ datasetName, datasetJson, isOpen, onClose, triggerInitialSummary }: DatasetChatbotProps) {
    const [messages, setMessages] = useState<Message[]>([
        { role: 'bot', content: `Hello! I'm your Data Assistant. Ask me anything about the **${datasetName}** dataset.` }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const initialized = useRef(false);

    // Auto-scroll to bottom
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isOpen]);

    // Initial Summary Trigger
    useEffect(() => {
        if (isOpen && triggerInitialSummary && !initialized.current) {
            initialized.current = true;
            handleSendMessage("Summary about the data set");
        }
    }, [isOpen, triggerInitialSummary]);

    // Reset if dataset changes
    useEffect(() => {
        setMessages([{ role: 'bot', content: `Hello! I'm your Data Assistant. Ask me anything about the **${datasetName}** dataset.` }]);
        initialized.current = false;
    }, [datasetName, datasetJson]);

    const handleSendMessage = async (text: string = input) => {
        if (!text.trim() && !triggerInitialSummary) return;

        // Add user message if it's not the auto-trigger
        if (text !== "Summary about the data set" || !triggerInitialSummary) {
            setMessages(prev => [...prev, { role: 'user', content: text }]);
        } else {
            // Specialized intro for auto-summary
            setMessages(prev => [...prev, { role: 'user', content: "Generate a summary of this dataset." }]);
        }

        setInput('');
        setIsLoading(true);

        try {
            const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
            const response = await fetch(`${apiUrl}/chat-dataset`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    message: text,
                    dataset_json: datasetJson,
                    dataset_name: datasetName
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to get response');
            }

            setMessages(prev => [...prev, { role: 'bot', content: data.response || "I couldn't analyze that." }]);
        } catch (error) {
            setMessages(prev => [...prev, { role: 'bot', content: "Sorry, I encountered an error connecting to the server." }]);
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    if (!isOpen) return null;

    return (

        <>
            {/* Backdrop for click-outside-to-close */}
            <div
                className="fixed inset-0 z-[50] bg-black/10 backdrop-blur-[1px]"
                onClick={onClose}
            />

            <div
                className="fixed inset-y-0 right-0 w-full sm:w-96 bg-gray-900/95 backdrop-blur-xl border-l border-white/10 shadow-2xl z-[60] flex flex-col animate-slide-in-right pointer-events-auto"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-white/10 bg-white/5">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-lg">
                            <Bot className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h3 className="font-bold text-white text-sm">Data Assistant</h3>
                            <p className="text-xs text-cyan-300 flex items-center gap-1">
                                <Database className="w-3 h-3" /> {datasetName}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-white/10 rounded-full text-gray-400 hover:text-white transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                    {messages.map((msg, idx) => (
                        <div
                            key={idx}
                            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                            <div
                                className={`max-w-[85%] rounded-2xl p-3 text-sm shadow-md whitespace-pre-wrap ${msg.role === 'user'
                                    ? 'bg-gradient-to-br from-blue-600 to-cyan-600 text-white rounded-br-none'
                                    : 'bg-white/10 border border-white/10 text-gray-100 rounded-bl-none'
                                    }`}
                            >
                                {msg.content}
                            </div>
                        </div>
                    ))}

                    {isLoading && (
                        <div className="flex justify-start">
                            <div className="bg-white/5 border border-white/5 rounded-2xl rounded-bl-none p-4 flex gap-2 items-center">
                                <Loader2 className="w-4 h-4 text-cyan-400 animate-spin" />
                                <span className="text-xs text-gray-400">Analyzing data...</span>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <div className="p-4 border-t border-white/10 bg-white/5">
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            handleSendMessage();
                        }}
                        className="flex items-center gap-2"
                    >
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask about columns, rows, or summary..."
                            disabled={isLoading}
                            className="flex-1 bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-cyan-500/50 transition-colors"
                        />
                        <button
                            type="submit"
                            disabled={!input.trim() || isLoading}
                            className="p-3 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 disabled:hover:bg-cyan-600 text-white rounded-xl transition-colors shadow-lg"
                        >
                            <Send className="w-5 h-5" />
                        </button>
                    </form>
                </div>
            </div>
        </>
    );
}
