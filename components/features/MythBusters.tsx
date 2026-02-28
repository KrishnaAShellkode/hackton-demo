import React, { useState, useCallback } from 'react';
import { bustDentalMyth } from '../../services/geminiService';
import { Spinner } from '../common/Spinner';
import type { MythBusterAnalysis } from '../../types';
import { Check, Ghost, Wand2, X, AlertTriangle, Users } from 'lucide-react';

const popularMyths = [
    "Is charcoal toothpaste better for whitening teeth?",
    "Do you only need to go to the dentist if your teeth hurt?",
    "Does chewing sugar-free gum replace brushing?",
    "Is it true that the harder you brush, the cleaner your teeth?",
    "Are dental x-rays dangerous?",
    "Can you get rid of a cavity by brushing really well?",
];

type Vote = 'Fact' | 'Fiction' | "It's Complicated";

const ResultsDisplay: React.FC<{ analysis: MythBusterAnalysis, communityVotes: { [key in Vote]: number } }> = ({ analysis, communityVotes }) => {
    const verdictStyles: Record<Vote, { icon: React.ReactNode, text: string, bg: string, border: string }> = {
        Fact: { icon: <Check size={32} />, text: 'text-green-300', bg: 'bg-green-500/20', border: 'border-green-500' },
        Fiction: { icon: <X size={32} />, text: 'text-red-300', bg: 'bg-red-500/20', border: 'border-red-500' },
        "It's Complicated": { icon: <Wand2 size={32} />, text: 'text-yellow-300', bg: 'bg-yellow-500/20', border: 'border-yellow-500' },
    };
    const currentStyle = verdictStyles[analysis.verdict];
    
    const totalVotes = Object.values(communityVotes).reduce((a: number, b: number) => a + b, 0);

    return (
        <div className="space-y-6">
            <div className={`p-6 rounded-lg border-2 ${currentStyle.border} ${currentStyle.bg} text-center`}>
                <div className={`mx-auto w-20 h-20 rounded-full flex items-center justify-center ${currentStyle.bg} border-4 ${currentStyle.border}`}>{currentStyle.icon}</div>
                <p className={`text-4xl font-extrabold ${currentStyle.text} mt-4`}>{analysis.verdict}</p>
            </div>

            <div className="bg-background-dark p-6 rounded-lg border border-border-dark">
                <h3 className="font-bold text-lg text-brand-primary mb-3">AI Explanation</h3>
                <p className="text-text-secondary-dark whitespace-pre-wrap">{analysis.explanation}</p>
            </div>
            
            <div className="bg-background-dark p-6 rounded-lg border border-border-dark">
                 <h3 className="font-bold text-lg text-brand-primary mb-4 flex items-center gap-2"><Users/> Community Verdict</h3>
                 <div className="space-y-2">
                    {(Object.keys(communityVotes) as Vote[]).map(key => (
                        <div key={key}>
                            <div className="flex justify-between text-sm font-semibold text-text-secondary-dark mb-1">
                                <span>{key}</span>
                                <span>{communityVotes[key]}%</span>
                            </div>
                            <div className="w-full bg-border-dark rounded-full h-2.5">
                                <div className={`${verdictStyles[key].bg.replace('/20', '/50')} h-2.5 rounded-full`} style={{ width: `${communityVotes[key]}%` }}></div>
                            </div>
                        </div>
                    ))}
                 </div>
            </div>
        </div>
    );
};


export const MythBusters: React.FC = () => {
    const [query, setQuery] = useState('');
    const [analysis, setAnalysis] = useState<MythBusterAnalysis | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [userVote, setUserVote] = useState<Vote | null>(null);

    // Mocked community votes for demonstration
    const communityVotes: { [key in Vote]: number } = { Fact: 34, Fiction: 58, "It's Complicated": 8 };

    const handleBustMyth = useCallback(async (myth: string) => {
        if (!myth.trim()) return;
        setIsLoading(true);
        setError(null);
        setAnalysis(null);
        setQuery(myth);
        try {
            const result = await bustDentalMyth(myth);
            if (result.error) setError(result.error);
            else setAnalysis(result);
        } catch (e: any) {
            setError(e.message || 'An unexpected error occurred.');
        } finally {
            setIsLoading(false);
        }
    }, []);

    const handleVote = (vote: Vote) => {
        setUserVote(vote);
        handleBustMyth(query);
    }
    
    const handleNewMyth = () => {
        setQuery('');
        setAnalysis(null);
        setUserVote(null);
        setError(null);
        setIsLoading(false);
    }

    return (
        <div className="max-w-3xl mx-auto space-y-8 animate-fade-in">
            <div className="text-center">
                <Ghost className="mx-auto h-16 w-16 text-brand-secondary mb-2" />
                <h1 className="text-4xl font-extrabold text-text-primary-dark">Myth Busters Arena</h1>
                <p className="text-text-secondary-dark mt-2">Cast your vote, see what the community thinks, then get the AI-verified truth.</p>
            </div>
            
            <div className="bg-surface-dark p-6 rounded-lg shadow-lg border border-border-dark">
                {userVote ? (
                    <>
                        <div className="flex justify-between items-start">
                             <h2 className="text-xl font-bold text-text-primary-dark mb-4">You voted on: "{query}"</h2>
                             <button onClick={handleNewMyth} className="text-sm font-semibold text-brand-primary hover:underline">Ask New Myth</button>
                        </div>
                        {isLoading && <div className="text-center p-8"><Spinner /></div>}
                        {error && <div className="bg-red-900/20 border border-red-500 text-red-300 p-4 rounded-lg flex items-center gap-4"><AlertTriangle /><div><h3 className="font-bold">An Error Occurred</h3><p>{error}</p></div></div>}
                        {analysis && <ResultsDisplay analysis={analysis} communityVotes={communityVotes} />}
                    </>
                ) : (
                    <>
                         <label htmlFor="myth-input" className="block text-lg font-semibold text-text-primary-dark mb-2">What's the myth?</label>
                         <textarea id="myth-input" value={query} onChange={e => setQuery(e.target.value)} placeholder="e.g., 'Are fruit juices good for teeth?'" rows={2} className="w-full bg-background-dark border border-border-dark rounded-lg p-3 text-text-primary-dark placeholder:text-text-secondary-dark focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <button onClick={() => handleVote('Fact')} disabled={!query.trim()} className="p-4 font-bold text-lg rounded-lg bg-green-500/20 text-green-300 hover:bg-green-500/30 disabled:opacity-50">Fact</button>
                            <button onClick={() => handleVote('Fiction')} disabled={!query.trim()} className="p-4 font-bold text-lg rounded-lg bg-red-500/20 text-red-300 hover:bg-red-500/30 disabled:opacity-50">Fiction</button>
                            <button onClick={() => handleVote("It's Complicated")} disabled={!query.trim()} className="p-4 font-bold text-lg rounded-lg bg-yellow-500/20 text-yellow-300 hover:bg-yellow-500/30 disabled:opacity-50">It's Complicated</button>
                        </div>
                    </>
                )}
            </div>

            {!userVote && (
                 <div className="pt-4">
                    <h3 className="text-center font-semibold text-text-primary-dark mb-4">Or pick a popular myth to bust:</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {popularMyths.map(myth => (
                            <button key={myth} onClick={() => setQuery(myth)} className="text-left bg-surface-dark p-4 rounded-lg hover:bg-border-dark transition-colors duration-200 text-sm text-text-secondary-dark font-medium">
                                {myth}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};
