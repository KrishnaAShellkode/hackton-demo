import React, { useState, useCallback, useRef } from 'react';
import { analyzeRadiograph } from '../../services/geminiService';
import type { RadiographAnalysis } from '../../types';
import { Spinner } from '../common/Spinner';
import { ScanSearch, UploadCloud, AlertTriangle, Lightbulb, CheckSquare, Microscope, Bot } from 'lucide-react';

const radiographTypes = ["Periapical (IOPA)", "Bitewing", "Occlusal", "Orthopantomogram (OPG)", "CBCT Slice", "Other"];

const AnalysisReport: React.FC<{ analysis: RadiographAnalysis; image: string; }> = ({ analysis, image }) => {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
                <img src={image} alt="Analyzed Radiograph" className="rounded-lg border-2 border-border-dark w-full" />
            </div>
            <div className="space-y-4">
                <div className="p-4 bg-amber-900/50 border-l-4 border-brand-secondary text-amber-200 rounded-r-lg">
                    <h4 className="font-bold flex items-center gap-2"><AlertTriangle size={18} /> Disclaimer</h4>
                    <p className="text-sm mt-1">{analysis.disclaimer}</p>
                </div>
                <div>
                    <h3 className="font-semibold text-lg text-text-primary-dark mb-2 flex items-center gap-2"><CheckSquare /> Overall Impression</h3>
                    <p className="text-text-secondary-dark text-sm p-3 bg-background-dark rounded-md">{analysis.overallImpression}</p>
                </div>
                {analysis.aiOpinion && (
                    <div>
                        <h3 className="font-semibold text-lg text-text-primary-dark mb-2 flex items-center gap-2"><Bot /> AI's Opinion</h3>
                        <div className="text-text-secondary-dark text-sm p-3 bg-brand-primary/10 rounded-md border-l-2 border-brand-primary">
                            <p className="whitespace-pre-wrap">{analysis.aiOpinion}</p>
                        </div>
                    </div>
                )}
                <div>
                    <h3 className="font-semibold text-lg text-text-primary-dark mb-2 flex items-center gap-2"><Microscope /> Specific Findings</h3>
                    <div className="space-y-2">
                        {analysis.findings.map((finding, i) => (
                            <div key={i} className="p-3 bg-background-dark rounded-md border-l-2 border-brand-primary">
                                <p className="font-semibold text-text-primary-dark text-sm">{finding.area}</p>
                                <p className="text-text-secondary-dark text-sm">{finding.observation}</p>
                                <p className="text-xs text-brand-secondary font-mono mt-1">Confidence: {Math.round(finding.confidenceScore * 100)}%</p>
                            </div>
                        ))}
                    </div>
                </div>
                 {analysis.incidentalFindings.length > 0 && (
                    <div>
                        <h3 className="font-semibold text-lg text-text-primary-dark mb-2 flex items-center gap-2"><Lightbulb /> Incidental Findings</h3>
                        <ul className="list-disc list-inside space-y-1 text-text-secondary-dark text-sm p-3 bg-background-dark rounded-md">
                            {analysis.incidentalFindings.map((item, i) => <li key={i}>{item}</li>)}
                        </ul>
                    </div>
                 )}
            </div>
        </div>
    );
};

export const RadixAI: React.FC = () => {
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [radiographType, setRadiographType] = useState(radiographTypes[0]);
    const [clinicalNotes, setClinicalNotes] = useState('');
    const [analysis, setAnalysis] = useState<RadiographAnalysis | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file && file.type.startsWith('image/')) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
            setAnalysis(null);
            setError(null);
        } else {
            setError("Please select a valid image file.");
            setImageFile(null);
            setImagePreview(null);
        }
    };

    const handleAnalyze = useCallback(async () => {
        if (!imageFile) {
            setError("Please upload a radiograph image first.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setAnalysis(null);
        try {
            const reader = new FileReader();
            reader.readAsDataURL(imageFile);
            reader.onload = async (e) => {
                const imageDataUrl = e.target?.result as string;
                const base64Image = imageDataUrl.split(',')[1];
                const result = await analyzeRadiograph(base64Image, imageFile.type, radiographType, clinicalNotes);
                if (result.error) throw new Error(result.error);
                setAnalysis(result);
                setIsLoading(false);
            };
            reader.onerror = () => {
                throw new Error("Failed to read the image file.");
            }
        } catch (e: any) {
            setError(e.message || "Failed to analyze the radiograph.");
            setIsLoading(false);
        }
    }, [imageFile, radiographType, clinicalNotes]);

    return (
        <div className="max-w-6xl mx-auto">
            <div className="text-center mb-8">
                <ScanSearch className="mx-auto h-16 w-16 text-brand-primary mb-2" />
                <h1 className="text-4xl font-extrabold text-text-primary-dark">Radix AI</h1>
                <p className="text-text-secondary-dark mt-2">AI-Powered Radiograph Analyzer for clinical decision support.</p>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <div className="lg:col-span-2 bg-surface-dark p-6 rounded-lg shadow-lg border border-border-dark space-y-4">
                    <h2 className="text-xl font-bold text-text-primary-dark">Upload Radiograph</h2>
                    <div onClick={() => fileInputRef.current?.click()} className="p-6 border-2 border-dashed border-border-dark rounded-lg text-center cursor-pointer hover:bg-background-dark/50 hover:border-brand-primary">
                        {imagePreview ? (
                            <img src={imagePreview} alt="Radiograph Preview" className="max-h-40 mx-auto rounded-md" />
                        ) : (
                            <>
                                <UploadCloud className="mx-auto w-12 h-12 text-text-secondary-dark" />
                                <p className="mt-2 text-sm text-text-secondary-dark">Click to upload or drag & drop</p>
                            </>
                        )}
                        <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
                    </div>
                    <div>
                        <label htmlFor="radiographType" className="block text-sm font-medium text-text-secondary-dark mb-2">Radiograph Type</label>
                        <select id="radiographType" value={radiographType} onChange={e => setRadiographType(e.target.value)} className="w-full bg-background-dark p-2 rounded-md border border-border-dark">
                            {radiographTypes.map(type => <option key={type}>{type}</option>)}
                        </select>
                    </div>
                     <div>
                        <label htmlFor="clinicalNotes" className="block text-sm font-medium text-text-secondary-dark mb-2">Clinical Notes (Optional)</label>
                        <textarea id="clinicalNotes" value={clinicalNotes} onChange={e => setClinicalNotes(e.target.value)} rows={3} placeholder="e.g., 'Patient reports pain on percussion tooth #36. History of trauma.'" className="w-full bg-background-dark p-2 rounded-md border border-border-dark text-sm"></textarea>
                    </div>
                    <button onClick={handleAnalyze} disabled={isLoading || !imageFile} className="w-full bg-brand-primary text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 disabled:opacity-50">
                        {isLoading ? <Spinner /> : <><ScanSearch size={18} /> Analyze with Radix AI</>}
                    </button>
                </div>

                <div className="lg:col-span-3">
                    {isLoading && <div className="bg-surface-dark p-8 rounded-lg h-full flex items-center justify-center"><Spinner /></div>}
                    {error && <div className="bg-red-500/10 p-4 rounded-lg text-red-300">{error}</div>}
                    {analysis && imagePreview && <AnalysisReport analysis={analysis} image={imagePreview} />}
                    {!isLoading && !analysis && !error && (
                        <div className="bg-surface-dark p-8 rounded-lg h-full flex flex-col items-center justify-center text-center border-2 border-dashed border-border-dark">
                            <Bot size={48} className="text-text-secondary-dark mb-4"/>
                            <p className="text-text-secondary-dark">Upload a radiograph to begin analysis. The AI report will appear here.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};