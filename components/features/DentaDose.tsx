import React, { useState, useCallback } from 'react';
import { calculateDrugDosage } from '../../services/geminiService';
import type { DosageResult } from '../../types';
import { Spinner } from '../common/Spinner';
import { Pill, Calculator, AlertTriangle, Info, CheckSquare } from 'lucide-react';

const commonAnesthetics = [
    "Lidocaine 2% with Epinephrine 1:100,000",
    "Articaine 4% with Epinephrine 1:100,000",
    "Mepivacaine 3%",
    "Bupivacaine 0.5% with Epinephrine 1:200,000",
];

const ResultDisplay: React.FC<{ result: DosageResult }> = ({ result }) => (
     <div className="space-y-6">
        <h3 className="text-3xl font-bold text-brand-primary">{result.drugName}</h3>
        
        <div className="p-4 bg-amber-900/50 border-l-4 border-brand-secondary text-amber-200 rounded-r-lg">
            <h4 className="font-bold flex items-center gap-2"><AlertTriangle size={18} /> Disclaimer</h4>
            <p className="text-sm mt-1">{result.disclaimer}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-background-dark p-4 rounded-lg">
                <p className="text-sm font-semibold text-text-secondary-dark">Max Recommended Dose</p>
                <p className="text-xl font-bold text-text-primary-dark">{result.maxRecommendedDose}</p>
            </div>
             <div className="bg-background-dark p-4 rounded-lg">
                <p className="text-sm font-semibold text-text-secondary-dark">Calculated Dose for Patient</p>
                <p className="text-xl font-bold text-text-primary-dark">{result.calculatedDose}</p>
            </div>
             {result.maxCartridges && (
                <div className="bg-background-dark p-4 rounded-lg md:col-span-2">
                    <p className="text-sm font-semibold text-text-secondary-dark">Maximum Cartridges (1.8mL)</p>
                    <p className="text-xl font-bold text-text-primary-dark">{result.maxCartridges}</p>
                </div>
             )}
        </div>
        
        <div>
            <h4 className="font-semibold text-lg text-text-primary-dark mb-2 flex items-center gap-2"><Info size={18} /> Administration Notes</h4>
            <p className="text-text-secondary-dark text-sm p-3 bg-background-dark rounded-md">{result.administrationNotes}</p>
        </div>
        
        <div>
            <h4 className="font-semibold text-lg text-text-primary-dark mb-2 flex items-center gap-2"><AlertTriangle size={18} /> Warnings & Considerations</h4>
            <ul className="list-disc list-inside space-y-1 text-text-secondary-dark text-sm p-3 bg-background-dark rounded-md">
                {result.warnings.map((warning, i) => <li key={i}>{warning}</li>)}
            </ul>
        </div>
    </div>
);


export const DentaDose: React.FC = () => {
    const [drugName, setDrugName] = useState(commonAnesthetics[0]);
    const [weight, setWeight] = useState('');
    const [age, setAge] = useState('');
    const [result, setResult] = useState<DosageResult | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    
    const handleCalculate = useCallback(async () => {
        if (!drugName || !weight) {
            setError("Drug name and patient weight are required.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setResult(null);
        try {
            const res = await calculateDrugDosage(drugName, parseFloat(weight), age ? parseInt(age) : null);
            if (res.error) throw new Error(res.error);
            setResult(res);
        } catch (e: any) {
            setError(e.message || "Failed to calculate dosage.");
        } finally {
            setIsLoading(false);
        }
    }, [drugName, weight, age]);

    const inputClass = "w-full bg-background-dark border border-border-dark rounded-lg p-3 text-text-primary-dark placeholder:text-text-secondary-dark focus:outline-none focus:ring-2 focus:ring-brand-primary";
    const labelClass = "block text-sm font-medium text-text-secondary-dark mb-2";

    return (
        <div className="max-w-3xl mx-auto">
            <div className="text-center mb-8">
                <Pill className="mx-auto h-16 w-16 text-brand-primary mb-2" />
                <h1 className="text-4xl font-extrabold text-text-primary-dark">DentaDose</h1>
                <p className="text-text-secondary-dark mt-2">AI-Powered Drug Dosage Calculator for Dental Professionals.</p>
            </div>
            
             <div className="bg-surface-dark p-6 rounded-lg shadow-lg border border-border-dark mb-6">
                <div className="space-y-4">
                    <div>
                        <label htmlFor="drugName" className={labelClass}>Drug Name *</label>
                        <input list="common-anesthetics" id="drugName" value={drugName} onChange={e => setDrugName(e.target.value)} className={inputClass} placeholder="e.g., Lidocaine 2% with Epinephrine 1:100,000" />
                        <datalist id="common-anesthetics">{commonAnesthetics.map(drug => <option key={drug} value={drug} />)}</datalist>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="weight" className={labelClass}>Patient Weight (kg) *</label>
                            <input type="number" id="weight" value={weight} onChange={e => setWeight(e.target.value)} placeholder="e.g., 70" className={inputClass} required />
                        </div>
                        <div>
                            <label htmlFor="age" className={labelClass}>Patient Age (years)</label>
                            <input type="number" id="age" value={age} onChange={e => setAge(e.target.value)} placeholder="Optional, for pediatrics" className={inputClass} />
                        </div>
                    </div>
                    <button onClick={handleCalculate} disabled={isLoading || !drugName || !weight} className="w-full mt-2 bg-brand-primary text-white font-bold py-3 rounded-lg hover:bg-teal-500 disabled:opacity-50 flex items-center justify-center gap-2">
                        {isLoading ? <Spinner /> : <><Calculator size={18} /> Calculate Dosage</>}
                    </button>
                </div>
            </div>

            {isLoading && <div className="text-center p-8"><Spinner /></div>}
            {error && <p className="text-red-400 text-center">{error}</p>}
            
            {result && (
                <div className="bg-surface-dark p-6 rounded-lg border border-border-dark mt-6 animate-fade-in">
                    <ResultDisplay result={result} />
                </div>
            )}
        </div>
    );
};