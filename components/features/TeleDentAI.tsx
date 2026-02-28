
import React, { useState, useRef, useCallback, useEffect } from 'react';
import { analyzeTeleDentImageForProfessional } from '../../services/geminiService';
import { Spinner } from '../common/Spinner';
import type { ProfessionalTeleDentAnalysis } from '../../types';
import { Camera, Video, VideoOff, Wand2, AlertTriangle, CheckSquare, Lightbulb, Activity, ChevronRight, RefreshCw, Bot } from 'lucide-react';
import { useTranslation } from '../../contexts/LanguageContext';

const AnalysisDisplay: React.FC<{ analysis: ProfessionalTeleDentAnalysis | null }> = ({ analysis }) => {
    if (!analysis) return null;

    const confidenceColor = analysis.confidenceScore > 0.7 ? 'text-green-400' : analysis.confidenceScore > 0.4 ? 'text-yellow-400' : 'text-red-400';

    return (
        <div className="bg-surface-dark p-6 rounded-lg shadow-md border border-border-dark animate-fade-in h-full flex flex-col">
            <h3 className="text-xl font-bold text-brand-primary mb-4 flex items-center gap-2"><Bot size={24}/> AI Consultation Assistant</h3>
            <div className="overflow-y-auto pr-2 flex-grow">
                <div className="mb-4 p-3 bg-amber-900/50 border-l-4 border-brand-secondary text-amber-200 rounded-r-lg">
                    <p className="text-xs">{analysis.disclaimer}</p>
                </div>
                <div className="space-y-5">
                    <div>
                        <h4 className="font-semibold text-lg text-text-primary-dark mb-2 flex items-center gap-2"><CheckSquare size={18}/> Preliminary Findings</h4>
                        <ul className="list-disc list-inside space-y-1 text-text-secondary-dark text-sm">{analysis.preliminaryFindings.map((item, i) => <li key={`finding-${i}`}>{item}</li>)}</ul>
                    </div>
                    <div>
                        <h4 className="font-semibold text-lg text-text-primary-dark mb-2 flex items-center gap-2"><Lightbulb size={18}/> Differential Diagnoses</h4>
                        <ul className="space-y-2">{analysis.differentialDiagnoses.map((item, i) => <li key={`diag-${i}`} className="p-2 bg-background-dark rounded-md"><strong className="text-text-primary-dark text-sm">{item.condition}:</strong> <span className="text-text-secondary-dark text-sm">{item.rationale}</span></li>)}</ul>
                    </div>
                    <div>
                        <h4 className="font-semibold text-lg text-text-primary-dark mb-2 flex items-center gap-2"><ChevronRight size={18}/> Recommended Actions</h4>
                        <ul className="list-disc list-inside space-y-1 text-text-secondary-dark text-sm">{analysis.recommendedActions.map((item, i) => <li key={`action-${i}`}>{item}</li>)}</ul>
                    </div>
                     <div>
                        <h4 className="font-semibold text-lg text-text-primary-dark mb-2 flex items-center gap-2"><Activity size={18}/> Confidence Score</h4>
                        <p className={`font-bold text-2xl ${confidenceColor}`}>{Math.round(analysis.confidenceScore * 100)}%</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export const TeleDentAI: React.FC = () => {
    const { t } = useTranslation();
    const [isCameraOn, setIsCameraOn] = useState(false);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysis, setAnalysis] = useState<ProfessionalTeleDentAnalysis | null>(null);
    const [error, setError] = useState<string | null>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const streamRef = useRef<MediaStream | null>(null);

    const stopCamera = useCallback(() => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
        setIsCameraOn(false);
    }, []);

    const startCamera = useCallback(async () => {
        if (isCameraOn) {
            stopCamera();
            return;
        }
        setError(null);
        setAnalysis(null);
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            streamRef.current = stream;
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }
            setIsCameraOn(true);
        } catch (err) {
            console.error("Error accessing camera:", err);
            setError('Could not access camera. Please check permissions.');
            setIsCameraOn(false);
        }
    }, [isCameraOn, stopCamera]);
    
    useEffect(() => {
        return () => {
            stopCamera();
        };
    }, [stopCamera]);

    const analyzeFrame = async () => {
        if (!videoRef.current || !canvasRef.current) return;
        setIsAnalyzing(true);
        setError(null);
        setAnalysis(null);

        const video = videoRef.current;
        const canvas = canvasRef.current;
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        canvas.getContext('2d')?.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        
        const imageDataUrl = canvas.toDataURL('image/jpeg');
        const base64Image = imageDataUrl.split(',')[1];
        
        try {
            const result = await analyzeTeleDentImageForProfessional(base64Image, 'image/jpeg');
            if (result.error) {
                setError(result.error);
            } else {
                setAnalysis(result);
            }
        } catch (err: any) {
            setError(err.message || 'Analysis failed.');
        } finally {
            setIsAnalyzing(false);
        }
    };

    const reset = () => {
        setAnalysis(null);
        setError(null);
    };

    return (
        <div className="max-w-7xl mx-auto">
            <div className="text-center mb-8">
                <h1 className="text-4xl font-extrabold text-text-primary-dark">Tele-Dent AI</h1>
                <p className="text-text-secondary-dark mt-2 max-w-2xl mx-auto">Live AI-assisted remote consultation for professionals. The AI provides real-time clinical decision support.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
                <div className="lg:col-span-3">
                    <div className="w-full aspect-video bg-black rounded-lg relative overflow-hidden shadow-lg border-2 border-border-dark">
                        <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                        {!isCameraOn && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50">
                                <VideoOff size={64} className="text-slate-500" />
                                <p className="mt-4 text-text-secondary-dark">Camera is off</p>
                            </div>
                        )}
                        {isAnalyzing && (
                             <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center gap-4">
                                <Spinner />
                                <p className="text-white font-semibold text-xl animate-pulse">AI is analyzing frame...</p>
                            </div>
                        )}
                    </div>
                    <div className="mt-4 p-4 bg-surface-dark rounded-lg flex justify-center items-center gap-4">
                        <button onClick={startCamera} className={`px-6 py-3 rounded-lg font-semibold flex items-center gap-2 transition-colors ${isCameraOn ? 'bg-red-600 text-white' : 'bg-green-600 text-white'}`}>
                            {isCameraOn ? <><VideoOff size={18}/> Stop Camera</> : <><Video size={18}/> Start Camera</>}
                        </button>
                        <button onClick={analyzeFrame} disabled={!isCameraOn || isAnalyzing} className="px-6 py-3 rounded-lg font-semibold flex items-center gap-2 bg-gradient-to-r from-brand-aurora-start to-brand-aurora-end text-white disabled:opacity-50 disabled:cursor-not-allowed">
                           <Wand2 size={18}/> Analyze Frame
                        </button>
                         {(analysis || error) && (
                            <button onClick={reset} className="px-4 py-3 rounded-lg font-semibold flex items-center gap-2 bg-border-dark text-text-primary-dark hover:bg-slate-700">
                                <RefreshCw size={18}/> Reset
                            </button>
                        )}
                    </div>
                </div>
                <div className="lg:col-span-2">
                    {error && (
                        <div className="bg-red-900/20 border border-red-500 text-red-300 p-4 rounded-lg flex items-center gap-4 mb-4">
                            <AlertTriangle />
                            <div><h3 className="font-bold">An Error Occurred</h3><p>{error}</p></div>
                        </div>
                    )}
                    {analysis ? <AnalysisDisplay analysis={analysis} /> : (
                         <div className="bg-surface-dark p-6 rounded-lg shadow-md border border-border-dark h-full text-center flex flex-col justify-center min-h-[400px]">
                            <p className="text-text-secondary-dark">AI analysis results will appear here.</p>
                        </div>
                    )}
                </div>
            </div>
            <canvas ref={canvasRef} className="hidden"></canvas>
        </div>
    );
};
