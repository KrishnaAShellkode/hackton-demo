
import React, { useState, useCallback, useRef, useEffect } from 'react';
import * as ReactRouterDOM from 'react-router-dom';
import { analyzeOralLesion, compareOralImages } from '../../services/geminiService';
import { Spinner } from '../common/Spinner';
import type { OralLesionAnalysis, SavedScreening, DentalComparisonAnalysis } from '../../types';
import { Camera, UploadCloud, AlertTriangle, FileUp, RefreshCw, X, ShieldAlert, Activity, Eye, HeartHandshake, User, ChevronRight, Droplet, Wind, Sun, Leaf, History, CheckSquare, ChevronLeft, Trash2, GitCompareArrows, Video, Wand2, VideoOff } from 'lucide-react';

const ORALSCREEN_HISTORY_KEY = 'oralScreeningHistory_v1';

// --- SUB-COMPONENTS ---

const RiskIndicator: React.FC<{ level: OralLesionAnalysis['riskLevel'], confidence?: number }> = ({ level, confidence }) => {
    const styles = {
        Low: { text: 'text-green-300', bg: 'bg-green-500/20', border: 'border-green-500' },
        Medium: { text: 'text-yellow-300', bg: 'bg-yellow-500/20', border: 'border-yellow-500' },
        High: { text: 'text-red-300', bg: 'bg-red-500/20', border: 'border-red-500' },
    };
    const currentStyle = styles[level] || styles.Medium;

    return (
        <div className={`p-4 rounded-lg flex items-center gap-4 ${currentStyle.bg} ${currentStyle.border} border-l-4`}>
            <div className={`text-4xl ${currentStyle.text}`}><ShieldAlert /></div>
            <div>
                <p className="text-sm text-text-secondary-dark">AI Risk Assessment</p>
                <p className={`font-bold text-2xl ${currentStyle.text}`}>{level} Risk</p>
                {confidence && <p className="text-xs text-text-secondary-dark">Confidence: {Math.round(confidence * 100)}%</p>}
            </div>
        </div>
    );
};

const LesionAnalysisDisplay: React.FC<{ analysis: OralLesionAnalysis | null }> = ({ analysis }) => {
    if (!analysis) return null;
    return (
        <div className="bg-surface-dark p-6 rounded-lg shadow-md border border-border-dark animate-fade-in h-full">
            <h3 className="text-2xl font-bold text-brand-primary mb-4">AI Screening Analysis</h3>
            <div className="mb-6 p-4 bg-amber-900/50 border-l-4 border-brand-secondary text-amber-200 rounded-r-lg">
                <h4 className="font-bold">Disclaimer</h4>
                <p className="text-sm">{analysis.disclaimer}</p>
            </div>
            <div className="space-y-4">
                 <RiskIndicator level={analysis.riskLevel} confidence={analysis.confidenceScore} />
                 <div><h4 className="font-semibold text-lg text-text-primary-dark mb-2">Observations</h4><ul className="list-disc list-inside space-y-1 text-text-secondary-dark">{analysis.observations.map((item, i) => <li key={i}>{item}</li>)}</ul></div>
                 <div><h4 className="font-semibold text-lg text-text-primary-dark mb-2">Recommendation</h4><p className="text-text-secondary-dark">{analysis.recommendation}</p></div>
            </div>
        </div>
    );
};


const LesionAnalyzer: React.FC<{ onAnalysisComplete: (screening: SavedScreening) => void }> = ({ onAnalysisComplete }) => {
    const [mode, setMode] = useState<'selector' | 'live' | 'upload_results'>('selector');
    const [isScanning, setIsScanning] = useState(false);
    const [isFrozen, setIsFrozen] = useState(false);
    const [analysis, setAnalysis] = useState<OralLesionAnalysis | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [imageSrc, setImageSrc] = useState<string | null>(null);

    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const analysisIntervalRef = useRef<number | null>(null);
    const targetingBoxRef = useRef<HTMLDivElement>(null);

    const stopCamera = useCallback(() => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
    }, []);

    const stopAnalysisLoop = useCallback(() => {
        if (analysisIntervalRef.current) {
            window.clearInterval(analysisIntervalRef.current);
            analysisIntervalRef.current = null;
        }
        setIsScanning(false);
    }, []);
    
    const reset = useCallback(() => {
        stopCamera();
        stopAnalysisLoop();
        setMode('selector');
        setAnalysis(null);
        setError(null);
        setImageSrc(null);
        setIsFrozen(false);
        if (fileInputRef.current) fileInputRef.current.value = "";
    }, [stopCamera, stopAnalysisLoop]);

    useEffect(() => {
        if (mode === 'live') {
            const startStream = async () => {
                try {
                    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
                    if (videoRef.current) {
                        videoRef.current.srcObject = stream;
                        streamRef.current = stream;
                    }
                } catch (err) {
                    console.error("Camera access error:", err);
                    setError('Could not access camera. Please check permissions.');
                    reset();
                }
            };
            startStream();
        } else {
            stopCamera();
        }
        return () => {
            stopCamera();
            stopAnalysisLoop();
        };
    }, [mode, reset, stopCamera, stopAnalysisLoop]);

    const analyzeFrame = useCallback(async () => {
        if (!videoRef.current || !canvasRef.current || document.hidden) return;
        
        const video = videoRef.current;
        const canvas = canvasRef.current;
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        canvas.getContext('2d')?.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        
        const imageDataUrl = canvas.toDataURL('image/jpeg');
        const base64Image = imageDataUrl.split(',')[1];
        
        try {
            const result = await analyzeOralLesion(base64Image, 'image/jpeg');
            if (result.error) setError(result.error);
            else {
                setAnalysis(result);
                if (targetingBoxRef.current && result.targetArea) {
                    const { x, y, width, height } = result.targetArea;
                    targetingBoxRef.current.style.left = `${x * 100}%`;
                    targetingBoxRef.current.style.top = `${y * 100}%`;
                    targetingBoxRef.current.style.width = `${width * 100}%`;
                    targetingBoxRef.current.style.height = `${height * 100}%`;
                    targetingBoxRef.current.style.opacity = '1';
                } else if (targetingBoxRef.current) {
                    targetingBoxRef.current.style.opacity = '0';
                }
                setError(null);
            }
        } catch (err: any) {
            setError(err.message || 'Analysis failed.');
            if (targetingBoxRef.current) targetingBoxRef.current.style.opacity = '0';
        }
    }, []);
    
    const handleToggleScan = () => {
        if (isScanning) {
            stopAnalysisLoop();
        } else {
            setIsScanning(true);
            analysisIntervalRef.current = window.setInterval(analyzeFrame, 2500);
        }
    };
    
    const handleFreezeAndSave = () => {
        stopAnalysisLoop();
        if (videoRef.current && canvasRef.current) {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            canvas.getContext('2d')?.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
            const dataUrl = canvas.toDataURL('image/jpeg');
            setImageSrc(dataUrl);
            setIsFrozen(true);
            
            if(analysis){
                const newScreening: SavedScreening = {
                    id: Date.now().toString(),
                    date: new Date().toISOString(),
                    imageSrc: dataUrl,
                    analysis
                };
                onAnalysisComplete(newScreening);
            }
        }
    };
    
    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = async (e) => {
                const dataUrl = e.target?.result as string;
                setImageSrc(dataUrl);
                setMode('upload_results');
                setIsScanning(true); // to show spinner
                try {
                    const base64Image = dataUrl.split(',')[1];
                    const result = await analyzeOralLesion(base64Image, file.type);
                    if (result.error) setError(result.error);
                    else {
                        setAnalysis(result);
                        if(result){
                            const newScreening: SavedScreening = {
                                id: Date.now().toString(),
                                date: new Date().toISOString(),
                                imageSrc: dataUrl,
                                analysis: result
                            };
                            onAnalysisComplete(newScreening);
                        }
                    }
                } catch (err: any) {
                    setError(err.message || 'Analysis failed.');
                } finally {
                    setIsScanning(false);
                }
            };
            reader.readAsDataURL(file);
        }
    };
    
    if (mode === 'selector') {
        return (
            <div className="bg-surface-dark p-8 rounded-2xl shadow-lg border border-border-dark animate-fade-in">
                <div className="text-center">
                    <Eye size={72} className="text-brand-primary mx-auto" />
                    <h2 className="text-4xl font-extrabold mt-4 text-text-primary-dark">AI Lesion Analyzer</h2>
                    <p className="text-text-secondary-dark mt-2 max-w-xl mx-auto">Upload or use your camera for a preliminary AI screening of a suspicious area. This is NOT a medical diagnosis.</p>
                </div>
                <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
                     <button onClick={() => setMode('live')} className="flex flex-col items-center justify-center gap-3 p-6 rounded-2xl w-full text-center transition-all duration-300 transform hover:scale-105 bg-background-dark text-text-primary-dark shadow-md border border-border-dark hover:bg-border-dark"><div className="w-16 h-16 rounded-full flex items-center justify-center bg-surface-dark"><Video size={40} className="text-brand-primary"/></div><span className="font-bold text-lg">Live Screening</span></button>
                     <button onClick={() => fileInputRef.current?.click()} className="flex flex-col items-center justify-center gap-3 p-6 rounded-2xl w-full text-center transition-all duration-300 transform hover:scale-105 bg-background-dark text-text-primary-dark shadow-md border border-border-dark hover:bg-border-dark"><div className="w-16 h-16 rounded-full flex items-center justify-center bg-surface-dark"><UploadCloud size={40} className="text-brand-primary"/></div><span className="font-bold text-lg">Upload Image</span></button>
                     <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden"/>
                </div>
            </div>
        );
    }
    
    if (mode === 'live' || mode === 'upload_results') {
        return (
            <div className="animate-fade-in">
                <button onClick={reset} className="text-brand-primary hover:underline mb-4 font-semibold text-sm">« Back to Mode Selection</button>
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
                    <div className="lg:col-span-3">
                        <div className="w-full aspect-video bg-black rounded-lg relative overflow-hidden shadow-lg border-2 border-border-dark">
                            {mode === 'live' && !isFrozen && <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />}
                            {(isFrozen || mode === 'upload_results') && imageSrc && <img src={imageSrc} alt="Oral screening" className="w-full h-full object-cover" />}
                            <div ref={targetingBoxRef} className="absolute border-2 border-yellow-300 rounded-md shadow-lg transition-all duration-500 opacity-0" style={{boxShadow: '0 0 20px yellow'}}></div>
                            <div className="absolute top-2 left-2 bg-black/50 p-2 rounded-lg text-white text-xs"><p>Position the area of concern in the center.</p></div>
                        </div>
                        {mode === 'live' && (
                            <div className="mt-4 p-4 bg-surface-dark rounded-lg flex justify-center items-center gap-4">
                                {isFrozen ? (
                                    <button onClick={reset} className="px-6 py-3 rounded-lg font-semibold flex items-center gap-2 bg-brand-secondary text-background-dark">Start New Scan</button>
                                ) : (
                                    <>
                                        <button onClick={handleToggleScan} className={`px-6 py-3 w-40 rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors ${isScanning ? 'bg-red-600 text-white' : 'bg-green-600 text-white'}`}>
                                            {isScanning ? <><Spinner/> Stop</> : <><Video size={18}/> Start</>}
                                        </button>
                                        <button onClick={handleFreezeAndSave} disabled={!isScanning} className="px-6 py-3 rounded-lg font-semibold flex items-center justify-center gap-2 bg-brand-primary text-white disabled:opacity-50">AI Smart Capture</button>
                                    </>
                                )}
                            </div>
                        )}
                    </div>
                    <div className="lg:col-span-2">
                        {error && <div className="bg-red-900/20 border border-red-500 text-red-300 p-4 rounded-lg flex items-center gap-4 mb-4"><AlertTriangle /><div><h3 className="font-bold">An Error Occurred</h3><p>{error}</p></div></div>}
                        {(isScanning && !analysis && !isFrozen) ? (
                            <div className="bg-surface-dark p-6 rounded-lg shadow-md border border-border-dark h-full text-center flex flex-col justify-center"><Spinner/><p className="mt-4 text-text-secondary-dark">Scanning...</p></div>
                        ) : analysis ? <LesionAnalysisDisplay analysis={analysis} /> : (
                             <div className="bg-surface-dark p-6 rounded-lg shadow-md border border-border-dark h-full text-center flex flex-col justify-center"><p className="text-text-secondary-dark">{mode === 'live' ? 'Click "Start" to begin screening.' : 'Analysis will appear here.'}</p></div>
                        )}
                    </div>
                </div>
                <canvas ref={canvasRef} className="hidden"></canvas>
            </div>
        );
    }
    
    return null;
};


const GuidedSelfExam: React.FC = () => {
    const examSteps = [
        { title: 'Get Ready', description: 'Wash your hands and stand in a well-lit area with a mirror.', icon: <HeartHandshake size={32}/> },
        { title: 'Face & Neck', description: 'Check your face and neck for lumps, bumps, or swelling on both sides.', icon: <User size={32}/> },
        { title: 'Lips', description: 'Examine the inside of your lips for sores or color changes.', icon: <Droplet size={32}/> },
        { title: 'Cheeks', description: 'Pull your cheek out to see inside. Look for red, white, or dark patches.', icon: <Wind size={32}/> },
    ];
    return (
        <div className="bg-surface-dark p-6 rounded-lg shadow-md border border-border-dark">
            <h3 className="text-2xl font-bold text-brand-primary mb-4">Interactive Self-Exam Checklist</h3>
            <p className="text-text-secondary-dark mb-6">Follow these steps for a thorough self-examination. See a professional if you find any sore, patch, or lump that does not heal within two weeks.</p>
            <div className="space-y-4">
                {examSteps.map((step, index) => (
                    <div key={index} className="flex items-start gap-4 p-4 bg-background-dark rounded-lg">
                        <div className="text-brand-secondary mt-1">{step.icon}</div>
                        <div>
                            <h4 className="font-semibold text-text-primary-dark">{step.title}</h4>
                            <p className="text-sm text-text-secondary-dark">{step.description}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

// --- Main Exported Component ---
export const OralScreen: React.FC = () => {
    const [activeTab, setActiveTab] = useState('analyzer');
    const [history, setHistory] = useState<SavedScreening[]>(() => {
        try {
            const saved = localStorage.getItem(ORALSCREEN_HISTORY_KEY);
            return saved ? JSON.parse(saved) : [];
        } catch { return []; }
    });

    useEffect(() => {
        localStorage.setItem(ORALSCREEN_HISTORY_KEY, JSON.stringify(history));
    }, [history]);

    const handleAnalysisComplete = (screening: SavedScreening) => {
        setHistory(prev => [screening, ...prev]);
    };

    const TabButton: React.FC<{ label: string; isActive: boolean; onClick: () => void; }> = ({ label, isActive, onClick }) => (
        <button
            onClick={onClick}
            className={`py-3 px-4 text-sm font-semibold transition-colors ${
                isActive
                ? 'border-b-2 border-brand-primary text-brand-primary'
                : 'border-b-2 border-transparent text-text-secondary-dark hover:text-text-primary-dark'
            }`}
        >
            {label}
        </button>
    );

    return (
        <div className="max-w-7xl mx-auto space-y-6">
            <div className="border-b border-border-dark flex items-center justify-center">
                <TabButton label="AI Analyzer" isActive={activeTab === 'analyzer'} onClick={() => setActiveTab('analyzer')} />
                <TabButton label="Self-Exam Guide" isActive={activeTab === 'exam'} onClick={() => setActiveTab('exam')} />
                <TabButton label="History" isActive={activeTab === 'history'} onClick={() => setActiveTab('history')} />
            </div>
            
            <div className="animate-fade-in">
                {activeTab === 'analyzer' && <LesionAnalyzer onAnalysisComplete={handleAnalysisComplete} />}
                {activeTab === 'exam' && <GuidedSelfExam />}
                {activeTab === 'history' && (
                    <div className="bg-surface-dark p-6 rounded-lg shadow-md border border-border-dark">
                        <h3 className="text-2xl font-bold text-brand-primary mb-4">Screening History</h3>
                        {history.length > 0 ? (
                            <div className="space-y-4">
                                {history.map(item => (
                                    <div key={item.id} className="bg-background-dark p-3 rounded-lg flex items-center gap-4">
                                        <img src={item.imageSrc} alt={`Screening from ${item.date}`} className="w-16 h-16 rounded-md object-cover" />
                                        <div className="flex-1">
                                            <p className="font-semibold">{`Screening from ${new Date(item.date).toLocaleString()}`}</p>
                                            <p className="text-sm">Risk Level: {item.analysis.riskLevel}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-center text-text-secondary-dark py-8">No screening history found.</p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};
