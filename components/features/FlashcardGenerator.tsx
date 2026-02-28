import React, { useState, useCallback, useEffect, useReducer, useMemo } from 'react';
import { generateFlashcardDeck } from '../../services/geminiService';
import type { Flashcard, FlashcardDeck } from '../../types';
import { Spinner } from '../common/Spinner';
import { Wand2, BookCopy, RefreshCw, FileText, BrainCircuit, XCircle, ThumbsUp, Trash2, PartyPopper, ChevronLeft, ChevronRight } from 'lucide-react';

// --- Internal Types for the Component ---
interface StudyCard extends Flashcard {
    id: string;
}
interface StudyDeck {
    id: string;
    title: string;
    cards: StudyCard[];
    createdAt: string;
}

// --- Generation Hub Component ---
const GenerationHub: React.FC<{
    onGenerate: (inputType: 'topic' | 'text', content: string, count: number, difficulty: 'Core Concepts' | 'Detailed Review' | 'Clinical Application') => void;
    isLoading: boolean;
    error: string | null;
}> = ({ onGenerate, isLoading, error }) => {
    const [inputType, setInputType] = useState<'topic' | 'text'>('topic');
    const [topic, setTopic] = useState('');
    const [text, setText] = useState('');
    const [numCards, setNumCards] = useState(10);
    const [difficulty, setDifficulty] = useState<'Core Concepts' | 'Detailed Review' | 'Clinical Application'>('Core Concepts');
    
    const handleGenerateClick = () => {
        const content = inputType === 'topic' ? topic : text;
        onGenerate(inputType, content, numCards, difficulty);
    };

    const canGenerate = (inputType === 'topic' ? topic.trim() : text.trim()) !== '';

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div className="text-center">
                <BookCopy size={48} className="mx-auto text-brand-primary mb-4" />
                <h1 className="text-4xl font-extrabold text-text-primary-dark">AI Flashcard Generator</h1>
                <p className="text-text-secondary-dark mt-2">Turn any dental topic or your own notes into interactive study decks.</p>
            </div>

            <div className="bg-surface-dark p-6 rounded-lg border border-border-dark space-y-4 shadow-lg">
                <div className="flex p-1 bg-background-dark rounded-lg border border-border-dark">
                    <button onClick={() => setInputType('topic')} className={`flex-1 p-2 text-sm rounded-md font-semibold ${inputType === 'topic' ? 'bg-brand-primary text-white' : 'hover:bg-border-dark'}`}>From Topic</button>
                    <button onClick={() => setInputType('text')} className={`flex-1 p-2 text-sm rounded-md font-semibold ${inputType === 'text' ? 'bg-brand-primary text-white' : 'hover:bg-border-dark'}`}>From Pasted Text</button>
                </div>
                {inputType === 'topic' ? (
                    <input type="text" value={topic} onChange={e => setTopic(e.target.value)} placeholder="e.g., 'Maxillary Canine Anatomy'" className="w-full bg-background-dark p-3 rounded-md border border-border-dark" />
                ) : (
                    <textarea value={text} onChange={e => setText(e.target.value)} placeholder="Paste your lecture notes or article here..." rows={6} className="w-full bg-background-dark p-3 rounded-md border border-border-dark" />
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="text-xs font-semibold text-text-secondary-dark">Number of cards: <span className="font-bold text-brand-primary">{numCards}</span></label>
                        <input type="range" min="5" max="25" step="5" value={numCards} onChange={e => setNumCards(Number(e.target.value))} className="w-full accent-brand-primary" />
                    </div>
                    <div>
                        <label className="text-xs font-semibold text-text-secondary-dark">Difficulty</label>
                        <select value={difficulty} onChange={e => setDifficulty(e.target.value as any)} className="w-full bg-background-dark p-2 rounded-md mt-1 text-sm border border-border-dark">
                            <option>Core Concepts</option>
                            <option>Detailed Review</option>
                            <option>Clinical Application</option>
                        </select>
                    </div>
                </div>
                {error && <p className="text-red-400 text-center text-sm">{error}</p>}
                <button onClick={handleGenerateClick} disabled={isLoading || !canGenerate} className="w-full bg-brand-primary text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 disabled:opacity-50">
                    {isLoading ? <><Spinner /> Generating Deck...</> : <><Wand2 size={18} /> Generate & Study</>}
                </button>
            </div>
        </div>
    );
};

// --- Study Session Reducer & State ---

interface StudySessionState {
    deck: StudyDeck;
    currentIndex: number;
    isFlipped: boolean;
    status: 'studying' | 'finished';
}

type StudySessionAction =
    | { type: 'START_SESSION' }
    | { type: 'FLIP_CARD' }
    | { type: 'NEXT_CARD' }
    | { type: 'PREVIOUS_CARD' }
    | { type: 'RESTART_SESSION' };

function studySessionReducer(state: StudySessionState, action: StudySessionAction): StudySessionState {
    switch (action.type) {
        case 'START_SESSION': {
            return {
                ...state,
                currentIndex: 0,
                isFlipped: false,
                status: state.deck.cards.length > 0 ? 'studying' : 'finished',
            };
        }
        case 'FLIP_CARD': {
            return { ...state, isFlipped: !state.isFlipped };
        }
        case 'NEXT_CARD': {
            const nextIndex = state.currentIndex + 1;
            if (nextIndex >= state.deck.cards.length) {
                return { ...state, status: 'finished' };
            }
            return {
                ...state,
                currentIndex: nextIndex,
                isFlipped: false,
            };
        }
        case 'PREVIOUS_CARD': {
            const prevIndex = Math.max(0, state.currentIndex - 1);
            return {
                ...state,
                currentIndex: prevIndex,
                isFlipped: false,
            };
        }
        case 'RESTART_SESSION': {
            return {
                ...state,
                currentIndex: 0,
                isFlipped: false,
                status: 'studying',
            };
        }
        default:
            return state;
    }
}


// --- Study Session Component ---
const StudySession: React.FC<{
    initialDeck: StudyDeck;
    onExit: () => void;
}> = ({ initialDeck, onExit }) => {
    const [state, dispatch] = useReducer(studySessionReducer, {
        deck: initialDeck,
        currentIndex: 0,
        isFlipped: false,
        status: 'studying',
    });

    useEffect(() => {
        dispatch({ type: 'START_SESSION' });
    }, [initialDeck]); // Only run when a new deck is passed in

    const { deck, currentIndex, isFlipped, status } = state;
    const currentCard = deck.cards[currentIndex];
    const totalCards = deck.cards.length;

    if (status === 'finished') {
        return (
            <div className="text-center p-8 bg-surface-dark rounded-lg max-w-lg mx-auto animate-fade-in">
                <PartyPopper size={48} className="mx-auto text-brand-secondary" />
                <h2 className="text-2xl font-bold mt-4">Deck Finished!</h2>
                <p className="text-text-secondary-dark mt-2">You've reviewed all the cards in this deck.</p>
                <div className="flex gap-4 mt-6">
                    <button onClick={() => dispatch({type: 'RESTART_SESSION'})} className="flex-1 bg-border-dark text-white font-semibold py-2 px-6 rounded-lg">Study Again</button>
                    <button onClick={onExit} className="flex-1 bg-brand-primary text-white font-semibold py-2 px-6 rounded-lg">Finish</button>
                </div>
            </div>
        );
    }
    
    if (!currentCard) {
        return (
            <div className="text-center p-8 bg-surface-dark rounded-lg max-w-lg mx-auto">
                <h2 className="text-2xl font-bold mt-4">This deck is empty!</h2>
                <div className="flex gap-4 mt-6">
                    <button onClick={onExit} className="flex-1 bg-brand-primary text-white font-semibold py-2 px-6 rounded-lg">Back to Hub</button>
                </div>
            </div>
        );
    }

    const progress = totalCards > 0 ? ((currentIndex + 1) / totalCards) * 100 : 0;

    return (
        <div className="max-w-3xl mx-auto flex flex-col items-center">
            <div className="w-full flex justify-between items-center mb-2">
                 <button onClick={onExit} className="font-semibold text-sm hover:underline text-text-secondary-dark">&larr; Exit Session</button>
                 <p className="font-bold text-text-primary-dark truncate px-4">{deck.title}</p>
                 <span className="text-sm text-text-secondary-dark">{currentIndex + 1}/{totalCards}</span>
            </div>
            
            <div className="w-full h-2 rounded-full bg-background-dark mb-4">
                <div className="bg-brand-primary h-full rounded-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
            </div>
            
            <div className="w-full h-80 flashcard-container mb-4">
                 <div className={`flashcard ${isFlipped ? 'is-flipped' : ''}`} onClick={() => dispatch({ type: 'FLIP_CARD' })}>
                    <div className="flashcard-face flashcard-front">
                        <div><p className="text-xs font-bold text-text-secondary-dark mb-4">QUESTION</p><p className="text-xl font-semibold">{currentCard.question}</p></div>
                    </div>
                    <div className="flashcard-face flashcard-back">
                        <div><p className="text-xs font-bold text-brand-primary mb-4">ANSWER</p><p className="text-lg text-brand-secondary">{currentCard.answer}</p></div>
                    </div>
                </div>
            </div>
            
            <div className="flex justify-between items-center w-full mt-4">
                <button onClick={() => dispatch({ type: 'PREVIOUS_CARD' })} disabled={currentIndex === 0} className="font-semibold px-6 py-3 rounded-lg bg-border-dark disabled:opacity-50 flex items-center gap-2">
                    <ChevronLeft size={18}/> Previous
                </button>
                <button onClick={() => dispatch({ type: 'NEXT_CARD' })} className="font-semibold px-6 py-3 rounded-lg bg-border-dark flex items-center gap-2">
                    Next <ChevronRight size={18}/>
                </button>
            </div>
        </div>
    );
};


// --- Main Component ---
export const FlashcardGenerator: React.FC = () => {
    const [view, setView] = useState<'hub' | 'session'>('hub');
    const [activeDeck, setActiveDeck] = useState<StudyDeck | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    
    const handleGenerate = async (inputType: 'topic' | 'text', content: string, count: number, difficulty: 'Core Concepts' | 'Detailed Review' | 'Clinical Application') => {
        setIsLoading(true);
        setError(null);
        try {
            const deckData = await generateFlashcardDeck(inputType, content, count, difficulty);
            if (deckData.error || deckData.flashcards.length === 0) {
                throw new Error(deckData.error || "AI failed to generate flashcards. Please try a different topic or text.");
            }
            
            const newDeck: StudyDeck = {
                id: Date.now().toString(),
                title: deckData.title,
                createdAt: new Date().toISOString(),
                cards: deckData.flashcards.map((fc, i) => ({ ...fc, id: `${Date.now()}-${i}` }))
            };
            
            setActiveDeck(newDeck);
            setView('session');
            
        } catch (e: any) {
            setError(e.message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleExitSession = () => {
        setActiveDeck(null);
        setView('hub');
    };

    return (
        <div className="max-w-7xl mx-auto">
            {view === 'hub' ? (
                <GenerationHub 
                    onGenerate={handleGenerate} 
                    isLoading={isLoading} 
                    error={error}
                />
            ) : activeDeck ? (
                <StudySession initialDeck={activeDeck} onExit={handleExitSession} />
            ) : null}
        </div>
    );
};