

import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { Question, StudySession, VivaSession } from '../../types';
import { generatePrepQuest, startStudySession, startVivaSession } from '../../services/geminiService';
import { Spinner } from '../common/Spinner';
import { Modal } from '../common/Modal';
import { BookText, ChevronLeft, Lightbulb, GraduationCap, Check, X, Bot, User, Send, Trophy, Swords, BrainCircuit, MessageSquare, ArrowRight, BookCopy, AlertTriangle, Flag, Timer, ChevronRight } from 'lucide-react';
import type { Chat } from '@google/genai';


const StudySessionComponent: React.FC<{ question: Question; onBack: () => void }> = ({ question, onBack }) => {
    const [session, setSession] = useState<StudySession | null>(null);
    const [history, setHistory] = useState<{ role: 'user' | 'tutor', text: string }[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const init = async () => {
            setIsLoading(true);
            const newSession = await startStudySession(question);
            setSession(newSession);
            setHistory([{ role: 'tutor', text: newSession.initialResponse }]);
            setIsLoading(false);
        };
        init();
    }, [question]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [history, isLoading]);

    const handleSend = async () => {
        if (!input.trim() || !session || isLoading) return;
        const userMessage = { role: 'user' as const, text: input };
        setHistory(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        // FIX: Per API guidelines, `sendMessage` requires an object with a `message` property.
        const response = await session.chat.sendMessage({ message: input });
        setHistory(prev => [...prev, { role: 'tutor', text: response.text }]);
        setIsLoading(false);
    };

    return (
        <div className="max-w-3xl mx-auto">
             <button onClick={onBack} className="flex items-center gap-1 text-brand-primary hover:underline mb-4 font-semibold text-sm"><ChevronLeft size={18} /> Back to Results</button>
             <div className="bg-surface-dark rounded-lg shadow-lg border border-border-dark flex flex-col h-[calc(100vh-12rem)]">
                 <div className="p-4 border-b border-border-dark">
                    <h3 className="font-bold text-text-primary-dark">Study Session</h3>
                    <p className="text-sm text-text-secondary-dark truncate">{question.questionText}</p>
                 </div>
                 <div className="flex-grow p-4 overflow-y-auto space-y-4">
                     {history.map((msg, i) => (
                         <div key={i} className={`flex items-start gap-3 ${msg.role === 'tutor' ? 'justify-start' : 'justify-end'}`}>
                             {msg.role === 'tutor' && <div className="w-8 h-8 rounded-full bg-brand-primary flex items-center justify-center flex-shrink-0"><Bot size={18} className="text-white"/></div>}
                             <div className={`px-4 py-2 rounded-lg max-w-md shadow-sm whitespace-pre-wrap ${msg.role === 'tutor' ? 'bg-background-dark' : 'bg-brand-primary text-white'}`}>{msg.text}</div>
                             {msg.role === 'user' && <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center flex-shrink-0"><User size={18} className="text-brand-secondary"/></div>}
                         </div>
                     ))}
                     {isLoading && <div className="flex justify-start"><div className="px-4 py-2 rounded-lg bg-background-dark"><Spinner/></div></div>}
                     <div ref={messagesEndRef} />
                 </div>
                 <div className="p-4 border-t border-border-dark flex items-center gap-2">
                     <input value={input} onChange={e => setInput(e.target.value)} onKeyPress={e => e.key === 'Enter' && handleSend} placeholder="Ask a question or type your answer..." className="flex-1 bg-background-dark border border-border-dark rounded-full py-2 px-4 text-sm text-text-primary-dark"/>
                     <button onClick={handleSend} disabled={isLoading || !input} className="bg-brand-primary p-2.5 rounded-full text-white disabled:opacity-50"><Send size={18}/></button>
                 </div>
             </div>
        </div>
    );
};

const QuestionPalette: React.FC<{
    count: number;
    answers: (string | null)[];
    marked: boolean[];
    current: number;
    onSelect: (index: number) => void;
}> = ({ count, answers, marked, current, onSelect }) => {
    const getStatus = (index: number): 'answered' | 'notAnswered' | 'marked' | 'answeredAndMarked' => {
        const isAnswered = answers[index] !== null;
        const isMarked = marked[index];
        if (isAnswered && isMarked) return 'answeredAndMarked';
        if (isAnswered) return 'answered';
        if (isMarked) return 'marked';
        return 'notAnswered';
    };

    const statusStyles = {
        answered: 'bg-green-500/20 text-green-300',
        notAnswered: 'bg-background-dark text-text-secondary-dark',
        marked: 'bg-purple-500/20 text-purple-300',
        answeredAndMarked: 'bg-purple-500/20 text-purple-300 ring-1 ring-green-500',
    };
    const currentStyle = 'ring-2 ring-brand-primary scale-110';

    return (
        <div className="bg-surface-dark p-4 rounded-lg border border-border-dark h-full flex flex-col">
            <h3 className="font-bold mb-4 text-center">Question Palette</h3>
            <div className="grid grid-cols-5 gap-2 flex-grow overflow-y-auto">
                {Array.from({ length: count }).map((_, i) => (
                    <button
                        key={i}
                        onClick={() => onSelect(i)}
                        className={`w-10 h-10 rounded-md font-bold text-sm flex items-center justify-center transition-all ${statusStyles[getStatus(i)]} ${i === current ? currentStyle : ''}`}
                        aria-label={`Go to question ${i + 1}`}
                    >
                        {i + 1}
                    </button>
                ))}
            </div>
            <div className="mt-4 text-xs space-y-1 text-text-secondary-dark pt-2 border-t border-border-dark">
                <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-sm bg-green-500/20"/> Answered</div>
                <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-sm bg-purple-500/20"/> Marked for Review</div>
                <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-sm bg-background-dark"/> Not Answered</div>
            </div>
        </div>
    );
};

const SubmitConfirmationModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    stats: { answered: number; marked: number; unanswered: number };
}> = ({ isOpen, onClose, onConfirm, stats }) => {
    if (!isOpen) return null;
    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Finish Test?">
            <div className="text-center">
                <p className="text-lg text-text-secondary-dark">Are you sure you want to submit your test?</p>
                <div className="my-6 grid grid-cols-2 gap-4">
                    <div className="bg-background-dark p-4 rounded-lg">
                        <p className="font-bold text-2xl text-green-400">{stats.answered}</p>
                        <p className="text-sm text-text-secondary-dark">Answered</p>
                    </div>
                    <div className="bg-background-dark p-4 rounded-lg">
                        <p className="font-bold text-2xl text-purple-400">{stats.marked}</p>
                        <p className="text-sm text-text-secondary-dark">Marked for Review</p>
                    </div>
                    <div className="bg-background-dark p-4 rounded-lg col-span-2">
                        <p className="font-bold text-2xl text-red-400">{stats.unanswered}</p>
                        <p className="text-sm text-text-secondary-dark">Not Answered</p>
                    </div>
                </div>
                <div className="flex justify-center gap-4">
                    <button onClick={onClose} className="bg-border-dark px-6 py-2 rounded-lg font-semibold">Cancel</button>
                    <button onClick={onConfirm} className="bg-brand-primary text-white px-6 py-2 rounded-lg font-semibold">Submit Now</button>
                </div>
            </div>
        </Modal>
    );
};

const QuestionRepository: React.FC = () => {
    const [mode, setMode] = useState<'quest_config' | 'quest_active' | 'quest_results' | 'study_session'>('quest_config');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [questTopic, setQuestTopic] = useState('');
    const [questCount, setQuestCount] = useState(10);
    const [timeLimit, setTimeLimit] = useState(10); // in minutes
    
    const [activeQuest, setActiveQuest] = useState<Question[] | null>(null);
    const [questAnswers, setQuestAnswers] = useState<(string | null)[]>([]);
    const [markedForReview, setMarkedForReview] = useState<boolean[]>([]);
    const [currentQuestIndex, setCurrentQuestIndex] = useState(0);
    const [timeLeft, setTimeLeft] = useState(0); // in seconds
    const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
    
    const [studyQuestion, setStudyQuestion] = useState<Question | null>(null);
    
    const handleFinishTest = useCallback(() => {
        setMode('quest_results');
        setTimeLeft(0);
    }, []);

    useEffect(() => {
        if (mode === 'quest_active' && timeLeft > 0) {
            const timerId = setInterval(() => {
                setTimeLeft(prevTime => prevTime - 1);
            }, 1000);
            return () => clearInterval(timerId);
        } else if (mode === 'quest_active' && timeLeft === 0 && activeQuest) {
            // Check activeQuest to prevent firing on initial render before test starts
            handleFinishTest();
        }
    }, [mode, timeLeft, activeQuest, handleFinishTest]);

    const handleStartQuest = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const questions = await generatePrepQuest(questTopic, questCount);
            if (!questions || questions.length === 0 || (questions as any).error) {
                throw new Error((questions as any).error || "The AI failed to generate any questions. Please try a different or more specific topic.");
            }
            setActiveQuest(questions);
            setQuestAnswers(Array(questions.length).fill(null));
            setMarkedForReview(Array(questions.length).fill(false));
            setCurrentQuestIndex(0);
            setTimeLeft(timeLimit * 60);
            setMode('quest_active');
        } catch (e: any) {
            setError(e.message || "Failed to generate quest.");
            setMode('quest_config');
        } finally {
            setIsLoading(false);
        }
    };

    const resetToConfig = () => {
        setMode('quest_config'); setIsLoading(false); setError(null);
        setActiveQuest(null); setQuestAnswers([]); setMarkedForReview([]);
        setCurrentQuestIndex(0); setStudyQuestion(null);
        setQuestTopic(''); setTimeLeft(0); setIsSubmitModalOpen(false);
    };
    
    switch(mode) {
        case 'quest_config':
            return (
                 <div className="max-w-2xl mx-auto text-center">
                    {error && <div className="p-4 mb-4 bg-red-500/10 text-red-300 rounded-lg">{error}</div>}
                    <div className="bg-surface-dark p-6 rounded-lg space-y-4 border border-border-dark shadow-lg">
                        <h3 className="text-xl font-bold">Configure Your Mock Test</h3>
                        <input type="text" value={questTopic} onChange={e => setQuestTopic(e.target.value)} placeholder="Enter a dental topic (e.g., 'Maxillary Canine Anatomy')" className="w-full bg-background-dark p-3 rounded-md border border-border-dark" />
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-text-secondary-dark text-left">Number of Questions: <span className="font-bold text-brand-primary">{questCount}</span></label>
                            <input type="range" min="5" max="20" step="5" value={questCount} onChange={e => setQuestCount(Number(e.target.value))} className="w-full h-2 bg-background-dark rounded-lg appearance-none cursor-pointer accent-brand-primary" />
                        </div>
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-text-secondary-dark text-left">Time Limit (minutes): <span className="font-bold text-brand-primary">{timeLimit}</span></label>
                            <input type="range" min="5" max="20" step="5" value={timeLimit} onChange={e => setTimeLimit(Number(e.target.value))} className="w-full h-2 bg-background-dark rounded-lg appearance-none cursor-pointer accent-brand-primary" />
                        </div>
                        <button onClick={handleStartQuest} disabled={isLoading || !questTopic.trim()} className="w-full bg-brand-primary text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 disabled:opacity-50">
                            {isLoading ? <Spinner /> : <>Start Test <ArrowRight size={18}/></>}
                        </button>
                    </div>
                </div>
            );
        case 'quest_active': {
            if (!activeQuest) return null;
            const question = activeQuest[currentQuestIndex];
            const minutes = Math.floor(timeLeft / 60);
            const seconds = timeLeft % 60;
            const answeredCount = questAnswers.filter(a => a !== null).length;
            const markedCount = markedForReview.filter(m => m === true).length;
            
            const handleAnswer = (answer: string) => {
                const newAnswers = [...questAnswers];
                newAnswers[currentQuestIndex] = answer;
                setQuestAnswers(newAnswers);
                setTimeout(() => handleNext(), 300); // Auto-next after a short delay
            };
            const handleMarkReview = () => setMarkedForReview(p => p.map((m, i) => i === currentQuestIndex ? !m : m));
            const handleNext = () => setCurrentQuestIndex(p => Math.min(activeQuest.length - 1, p + 1));
            const handlePrev = () => setCurrentQuestIndex(p => Math.max(0, p - 1));

            return (
                <>
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                        <div className="lg:col-span-3">
                            <div className="bg-surface-dark p-6 rounded-lg border border-border-dark min-h-[60vh] flex flex-col">
                                <div className="flex justify-between items-center mb-4">
                                    <h2 className="text-xl font-bold">Test: {activeQuest[0].subject}</h2>
                                    <div className="flex items-center gap-4">
                                        <div className="flex items-center gap-2 font-mono text-lg font-semibold bg-background-dark px-3 py-1.5 rounded-md">
                                            <Timer size={20}/>
                                            <span>{String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}</span>
                                        </div>
                                        <button onClick={() => setIsSubmitModalOpen(true)} className="bg-red-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-red-700 text-sm">Submit Test</button>
                                    </div>
                                </div>
                                <p className="text-text-secondary-dark mb-6">Question {currentQuestIndex + 1} of {activeQuest.length}</p>
                                <p className="font-semibold text-lg text-text-primary-dark mb-6 flex-grow">{question.questionText}</p>
                                <div className="space-y-3">
                                    {question.options?.map(opt => (
                                        <button key={opt} onClick={() => handleAnswer(opt)} className={`w-full text-left p-4 rounded-lg border-2 transition-colors ${questAnswers[currentQuestIndex] === opt ? 'bg-brand-primary/20 border-brand-primary' : 'bg-background-dark border-border-dark hover:border-slate-700'}`}>{opt}</button>
                                    ))}
                                </div>
                                 <div className="mt-6 pt-4 border-t border-border-dark flex justify-between items-center">
                                    <button onClick={handleMarkReview} className={`px-4 py-2 rounded-md font-semibold text-sm flex items-center gap-2 ${markedForReview[currentQuestIndex] ? 'bg-purple-500/20 text-purple-300' : 'bg-border-dark text-text-secondary-dark'}`}>
                                        <Flag size={16}/> Mark for Review
                                    </button>
                                    <div className="flex gap-2">
                                        <button onClick={handlePrev} disabled={currentQuestIndex === 0} className="px-4 py-2 rounded-md font-semibold text-sm bg-border-dark text-text-secondary-dark disabled:opacity-50"><ChevronLeft size={18}/></button>
                                        <button onClick={handleNext} disabled={currentQuestIndex === activeQuest.length - 1} className="px-4 py-2 rounded-md font-semibold text-sm bg-border-dark text-text-secondary-dark disabled:opacity-50"><ChevronRight size={18}/></button>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="lg:col-span-1">
                            <QuestionPalette count={activeQuest.length} answers={questAnswers} marked={markedForReview} current={currentQuestIndex} onSelect={setCurrentQuestIndex} />
                        </div>
                    </div>
                    <SubmitConfirmationModal
                        isOpen={isSubmitModalOpen}
                        onClose={() => setIsSubmitModalOpen(false)}
                        onConfirm={() => {
                            setIsSubmitModalOpen(false);
                            handleFinishTest();
                        }}
                        stats={{ answered: answeredCount, marked: markedCount, unanswered: activeQuest.length - answeredCount }}
                    />
                </>
            );
        }
        case 'quest_results': {
            if (!activeQuest) return null;
            const score = activeQuest.reduce((acc, q, i) => acc + (q.answer === questAnswers[i] ? 1 : 0), 0);
            return (
                <div className="max-w-4xl mx-auto">
                    <div className="bg-surface-dark p-8 rounded-lg text-center mb-6 border border-border-dark">
                        <Trophy size={48} className="mx-auto text-brand-secondary mb-3"/>
                        <h2 className="text-3xl font-bold text-text-primary-dark">Test Complete!</h2>
                        <div className="flex justify-center items-center gap-6 mt-4">
                            <div><p className="text-text-secondary-dark">Score</p><p className="text-4xl font-extrabold text-brand-primary">{score}/{activeQuest.length}</p></div>
                        </div>
                        <button onClick={resetToConfig} className="mt-6 bg-brand-primary text-white font-bold py-2 px-6 rounded-lg hover:bg-teal-500">Take Another Test</button>
                    </div>
                    <div className="space-y-4">
                        <h3 className="text-xl font-bold">Review Your Answers</h3>
                        {activeQuest.map((q, i) => {
                            const userAnswer = questAnswers[i];
                            const isCorrect = userAnswer === q.answer;
                            return (
                                <div key={q.id} className={`p-4 rounded-lg border-l-4 ${isCorrect ? 'border-green-500 bg-green-500/10' : 'border-red-500 bg-red-500/10'}`}>
                                    <p className="font-semibold text-text-primary-dark">{i+1}. {q.questionText}</p>
                                    <div className="mt-3 text-sm space-y-2">
                                        <p>Your answer: <span className={`font-mono p-1 rounded ${isCorrect ? 'bg-green-500/20' : 'bg-red-500/20'}`}>{userAnswer || 'Not Answered'}</span></p>
                                        {!isCorrect && <p>Correct answer: <span className="font-mono p-1 rounded bg-green-500/20">{q.answer}</span></p>}
                                        <div className="pt-2">
                                            <p className="font-semibold text-text-secondary-dark">Explanation:</p>
                                            <p className="text-text-secondary-dark">{q.modelAnswer}</p>
                                        </div>
                                    </div>
                                    <div className="mt-3 flex justify-end">
                                        <button onClick={() => { setStudyQuestion(q); setMode('study_session'); }} className="text-sm font-semibold text-brand-secondary hover:underline flex items-center gap-2"><BrainCircuit size={16}/> Enter Study Session</button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            );
        }
        case 'study_session':
             return studyQuestion && <StudySessionComponent question={studyQuestion} onBack={() => setMode('quest_results')} />;
        default: return null;
    }
};

const AIViva: React.FC = () => {
    const [vivaState, setVivaState] = useState<'config' | 'active' | 'finished'>('config');
    const [topic, setTopic] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [session, setSession] = useState<VivaSession | null>(null);
    const [history, setHistory] = useState<{ role: 'user' | 'professor', text: string }[]>([]);
    const [userInput, setUserInput] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [history, isLoading]);

    const handleStart = async () => {
        if (!topic.trim()) return;
        setIsLoading(true);
        setError(null);
        setHistory([]);
        try {
            const newSession = await startVivaSession(topic);
            setSession(newSession);
            setHistory([{ role: 'professor', text: newSession.initialQuestion }]);
            setVivaState('active');
        } catch (e: any) {
            setError(e.message || "Failed to start viva session.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleSend = async () => {
        if (!userInput.trim() || !session || isLoading) return;
        const userMessage = { role: 'user' as const, text: userInput };
        setHistory(prev => [...prev, userMessage]);
        setUserInput('');
        setIsLoading(true);

        try {
            // FIX: Per API guidelines, `sendMessage` requires an object with a `message` property.
            const response = await session.chat.sendMessage({ message: userInput });
            setHistory(prev => [...prev, { role: 'professor', text: response.text }]);
        } catch (e: any) {
            setError(e.message || "There was an error communicating with the AI professor.");
            setHistory(prev => [...prev, { role: 'professor', text: "I seem to be having trouble connecting. Please try again in a moment." }]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleEndSession = () => {
        setVivaState('finished');
    };

    const handleRestart = () => {
        setVivaState('config');
        setTopic('');
        setHistory([]);
        setSession(null);
        setError(null);
    };

    if (vivaState === 'config') {
        return (
            <div className="max-w-2xl mx-auto text-center">
                <div className="bg-surface-dark p-6 rounded-lg space-y-4">
                    <h3 className="text-xl font-bold">Start an AI Viva Session</h3>
                    {error && <div className="p-3 bg-red-500/10 text-red-300 rounded-lg">{error}</div>}
                    <input type="text" value={topic} onChange={e => setTopic(e.target.value)} onKeyPress={e => e.key === 'Enter' && handleStart()} placeholder="Enter a dental topic (e.g., 'Oral Pathology')" className="w-full bg-background-dark p-3 rounded-md border border-border-dark" />
                    <button onClick={handleStart} disabled={isLoading || !topic.trim()} className="w-full bg-brand-secondary text-background-dark font-bold py-3 rounded-lg flex items-center justify-center gap-2 disabled:opacity-50">
                        {isLoading ? <Spinner /> : <>Start Viva <ArrowRight size={18}/></>}
                    </button>
                </div>
            </div>
        );
    }

    if (vivaState === 'finished') {
        return (
             <div className="max-w-2xl mx-auto text-center bg-surface-dark p-8 rounded-lg">
                <Trophy size={48} className="mx-auto text-brand-secondary mb-3"/>
                <h2 className="text-3xl font-bold text-text-primary-dark">Viva Session Finished!</h2>
                <p className="text-text-secondary-dark mt-2">You have completed the viva on "{topic}". Great work! Keep practicing to master the topic.</p>
                <button onClick={handleRestart} className="mt-6 bg-brand-primary text-white font-bold py-2 px-6 rounded-lg hover:bg-teal-500">Start a New Viva</button>
            </div>
        )
    }

    // Active Viva Session
    return (
        <div className="max-w-3xl mx-auto">
             <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-text-primary-dark">Viva: {topic}</h2>
                <button onClick={handleEndSession} className="text-sm font-semibold text-red-400 hover:underline bg-red-500/10 px-3 py-1.5 rounded-md">End Session</button>
            </div>
             <div className="bg-surface-dark rounded-lg shadow-lg border border-border-dark flex flex-col h-[calc(100vh-14rem)]">
                 <div className="p-4 border-b border-border-dark flex items-center gap-3">
                    <Bot size={20} className="text-brand-primary flex-shrink-0"/>
                    <p className="text-sm text-text-secondary-dark font-semibold">AI Professor is conducting the viva...</p>
                 </div>
                 <div className="flex-grow p-4 overflow-y-auto space-y-4">
                     {history.map((msg, i) => (
                         <div key={i} className={`flex items-start gap-3 ${msg.role === 'professor' ? 'justify-start' : 'justify-end'}`}>
                             {msg.role === 'professor' && <div className="w-8 h-8 rounded-full bg-brand-primary flex items-center justify-center flex-shrink-0"><Bot size={18} className="text-white"/></div>}
                             <div className={`px-4 py-2 rounded-lg max-w-md shadow-sm whitespace-pre-wrap ${msg.role === 'professor' ? 'bg-background-dark' : 'bg-brand-primary text-white'}`}>{msg.text}</div>
                             {msg.role === 'user' && <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center flex-shrink-0"><User size={18} className="text-brand-secondary"/></div>}
                         </div>
                     ))}
                     {isLoading && <div className="flex justify-start"><div className="px-4 py-2 rounded-lg bg-background-dark"><Spinner/></div></div>}
                     <div ref={messagesEndRef} />
                 </div>
                 <div className="p-4 border-t border-border-dark flex items-center gap-2">
                     <input value={userInput} onChange={e => setUserInput(e.target.value)} onKeyPress={e => e.key === 'Enter' && handleSend} placeholder="Type your answer..." className="flex-1 bg-background-dark border border-border-dark rounded-full py-2 px-4 text-sm text-text-primary-dark"/>
                     <button onClick={handleSend} disabled={isLoading || !userInput} className="bg-brand-primary p-2.5 rounded-full text-white disabled:opacity-50"><Send size={18}/></button>
                 </div>
             </div>
        </div>
    );
};


export const DentPrepHub: React.FC = () => {
    const [view, setView] = useState<'repository' | 'viva'>('repository');
    
    return (
        <div className="max-w-7xl mx-auto animate-fade-in">
             <div className="text-center mb-8">
                <h1 className="text-4xl font-extrabold text-text-primary-dark">Dent Prep Hub</h1>
                <p className="text-text-secondary-dark mt-2">Your AI-powered toolkit for mastering dental exams.</p>
            </div>
            
            <div className="flex justify-center border-b border-border-dark mb-6">
                <button onClick={() => setView('repository')} className={`flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-t-lg transition-colors ${view === 'repository' ? 'bg-surface-dark text-brand-primary border-b-2 border-brand-primary' : 'text-text-secondary-dark hover:bg-border-dark'}`}>
                    <BookCopy size={18}/> Mock Tests
                </button>
                 <button onClick={() => setView('viva')} className={`flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-t-lg transition-colors ${view === 'viva' ? 'bg-surface-dark text-brand-primary border-b-2 border-brand-primary' : 'text-text-secondary-dark hover:bg-border-dark'}`}>
                    <Swords size={18}/> AI Viva
                </button>
            </div>

            {view === 'repository' && <QuestionRepository />}
            {view === 'viva' && <AIViva />}
        </div>
    );
};