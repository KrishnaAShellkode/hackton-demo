import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createSymptomChat } from '../../services/geminiService';
import { Spinner } from '../common/Spinner';
import type { SymptomAnalysis } from '../../types';
import { HeartPulse, ShieldAlert, Siren, Stethoscope, AlertTriangle, User, Bot, Send, RefreshCw } from 'lucide-react';
import type { Chat } from "@google/genai";

const cleanJsonString = (jsonString: string): string => {
    return jsonString.replace(/^```json\s*/, '').replace(/\s*```$/, '').trim();
};

const UrgencyIndicator: React.FC<{ urgency: SymptomAnalysis['urgency'] }> = ({ urgency }) => {
    const styles = {
        'Non-urgent': { icon: <HeartPulse />, text: 'text-green-300', bg: 'bg-green-500/20', border: 'border-green-500/50' },
        'See a dentist soon': { icon: <Stethoscope />, text: 'text-yellow-300', bg: 'bg-yellow-500/20', border: 'border-yellow-500/50' },
        'Urgent dental care recommended': { icon: <Siren />, text: 'text-red-300', bg: 'bg-red-500/20', border: 'border-red-500/50' },
    };
    const currentStyle = styles[urgency] || styles['See a dentist soon'];
    return (
        <div className={`p-4 rounded-lg flex items-center gap-4 ${currentStyle.bg} ${currentStyle.border} border-l-4`}>
            <div className={`text-4xl ${currentStyle.text}`}>{currentStyle.icon}</div>
            <div><p className={`font-bold text-lg ${currentStyle.text}`}>{urgency}</p></div>
        </div>
    );
};

interface Message {
  role: 'user' | 'model';
  text: string;
}

const ChatMessage: React.FC<{ message: Message }> = ({ message }) => {
    const isModel = message.role === 'model';
    return (
        <div className={`flex items-start my-4 gap-3 ${isModel ? 'justify-start' : 'justify-end'}`}>
            {isModel && (
                 <div className="w-10 h-10 bg-brand-primary rounded-full flex items-center justify-center font-bold flex-shrink-0">
                    <Bot className="text-white"/>
                </div>
            )}
            <div className={`px-4 py-3 rounded-xl max-w-2xl shadow-sm ${isModel ? 'bg-surface-dark text-text-primary-dark' : 'bg-brand-primary text-white'}`}>
                <p className="whitespace-pre-wrap">{message.text}</p>
            </div>
             {!isModel && (
                 <div className="w-10 h-10 bg-slate-700 rounded-full flex items-center justify-center font-bold flex-shrink-0">
                    <User className="text-brand-secondary"/>
                </div>
            )}
        </div>
    );
};


const AnalysisReport: React.FC<{ analysis: SymptomAnalysis, onRestart: () => void }> = ({ analysis, onRestart }) => {
    return (
        <div className="bg-surface-dark p-6 rounded-lg border border-border-dark animate-fade-in">
            <h3 className="text-2xl font-bold text-center text-brand-primary mb-4">Analysis Complete</h3>
            <div className="space-y-6">
                <div className="p-4 bg-amber-900/50 border-l-4 border-brand-secondary text-amber-200 rounded-r-lg">
                    <h4 className="font-bold">Disclaimer</h4>
                    <p className="text-sm">{analysis.disclaimer}</p>
                </div>
                <div>
                    <h4 className="font-semibold text-lg text-text-primary-dark mb-2">Urgency Level</h4>
                    <UrgencyIndicator urgency={analysis.urgency} />
                </div>
                <div>
                    <h4 className="font-semibold text-lg text-text-primary-dark mb-2">Possible Conditions</h4>
                    <ul className="space-y-2">
                        {analysis.possibleConditions.map((cond, i) => (
                            <li key={i} className="p-3 bg-background-dark rounded-md">
                                <p className="font-semibold text-text-primary-dark">{cond.name}</p>
                                <p className="text-sm text-text-secondary-dark">{cond.description}</p>
                            </li>
                        ))}
                    </ul>
                </div>
                <div>
                    <h4 className="font-semibold text-lg text-text-primary-dark mb-2">Recommended Actions</h4>
                    <ul className="list-disc list-inside space-y-1 text-text-secondary-dark">{analysis.recommendedActions.map((act, i) => <li key={i}>{act}</li>)}</ul>
                </div>
            </div>
            <button onClick={onRestart} className="w-full mt-6 bg-brand-primary text-white font-bold py-3 rounded-lg hover:bg-teal-500 flex items-center justify-center gap-2">
                <RefreshCw size={18}/> Start Over
            </button>
        </div>
    );
};


export const SymptomChecker: React.FC = () => {
    const [chat, setChat] = useState<Chat | null>(null);
    const [history, setHistory] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [analysis, setAnalysis] = useState<SymptomAnalysis | null>(null);
    const [error, setError] = useState<string | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const startChat = useCallback(() => {
        const chatInstance = createSymptomChat();
        setChat(chatInstance);
        setHistory([{ role: 'model', text: "Type your symptoms below to begin." }]);
        setAnalysis(null);
        setInput('');
        setIsLoading(false);
        setError(null);
    }, []);

    useEffect(() => {
        startChat();
    }, [startChat]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [history, isLoading]);

    const handleSend = async () => {
        if (!input.trim() || isLoading || !chat) return;

        const userMessage: Message = { role: 'user', text: input };
        setHistory(prev => [...prev, userMessage]);
        const currentInput = input;
        setInput('');
        setIsLoading(true);
        setError(null);

        try {
            const response = await chat.sendMessage({ message: currentInput });
            let analysisData: SymptomAnalysis;
            try {
                const cleanedJson = cleanJsonString(response.text);
                analysisData = JSON.parse(cleanedJson);
            } catch (parseError) {
                console.error("JSON Parse Error:", parseError, "Raw text:", response.text);
                throw new Error("The AI returned an invalid response. Please try rephrasing your message.");
            }

            if (analysisData.error) {
                throw new Error(analysisData.error);
            }

            if (analysisData.isComplete) {
                setAnalysis(analysisData);
                setHistory(prev => [...prev, { role: 'model', text: "Analysis Complete. Please consult a dentist." }]);
            } else if (analysisData.followUpQuestion) {
                setHistory(prev => [...prev, { role: 'model', text: analysisData.followUpQuestion }]);
            } else {
                 throw new Error("The AI's response was incomplete. Please try again.");
            }
        } catch (err: any) {
            setError(err.message || 'An unexpected error occurred.');
            setHistory(prev => [...prev, { role: 'model', text: `Sorry, an error occurred: ${err.message}` }]);
        } finally {
            setIsLoading(false);
        }
    };

    if (analysis) {
        return <AnalysisReport analysis={analysis} onRestart={startChat} />;
    }

    return (
        <div className="max-w-2xl mx-auto">
            <div className="text-center mb-6">
                <HeartPulse className="mx-auto h-16 w-16 text-brand-primary mb-2" />
                <h1 className="text-3xl font-extrabold text-text-primary-dark">AI Symptom Checker</h1>
                <p className="text-text-secondary-dark mt-2">Describe your dental symptoms to get AI-powered insights. This is not a diagnosis.</p>
            </div>

            <div className="bg-surface-dark rounded-lg shadow-lg border border-border-dark flex flex-col h-[70vh]">
                <div className="flex-grow p-4 overflow-y-auto">
                     {history.map((msg, index) => <ChatMessage key={index} message={msg} />)}
                     {isLoading && (
                        <div className="flex items-start my-4 justify-start gap-3">
                            <div className="w-10 h-10 bg-brand-primary rounded-full flex items-center justify-center font-bold flex-shrink-0"><Bot className="text-white"/></div>
                            <div className="px-4 py-3 rounded-xl bg-surface-dark text-text-primary-dark"><Spinner/></div>
                        </div>
                     )}
                     <div ref={messagesEndRef} />
                </div>

                <div className="p-4 border-t border-border-dark flex items-center gap-2">
                    <input
                      type="text"
                      value={input}
                      onChange={e => setInput(e.target.value)}
                      onKeyPress={e => e.key === 'Enter' && handleSend()}
                      placeholder={history.length <= 1 ? "Describe your symptoms..." : "Answer the question here..."}
                      className="flex-1 bg-background-dark border border-border-dark rounded-full py-3 px-5 text-text-primary-dark placeholder:text-text-secondary-dark focus:outline-none focus:ring-2 focus:ring-brand-primary"
                      disabled={isLoading}
                    />
                    <button
                      onClick={handleSend}
                      disabled={isLoading || input.trim() === ''}
                      className="bg-brand-primary text-white rounded-full w-12 h-12 flex items-center justify-center disabled:bg-teal-800 disabled:cursor-not-allowed hover:bg-teal-500 transition-colors"
                    >
                      <Send size={20} />
                    </button>
                </div>
            </div>
        </div>
    );
};