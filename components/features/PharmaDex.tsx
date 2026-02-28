import React, { useState, useCallback } from 'react';
import { getDrugInformation, generatePrescription, calculateDrugDosage } from '../../services/geminiService';
import type { DrugInfo, PrescriptionDetails, DosageResult } from '../../types';
import { Spinner } from '../common/Spinner';
import { BookHeart, Search, Wand2, AlertTriangle, FileText, Pill, CheckSquare, Info, Calculator } from 'lucide-react';

const commonDrugs = [
    "Lidocaine 2% with Epinephrine 1:100,000",
    "Articaine 4% with Epinephrine 1:100,000",
    "Mepivacaine 3%",
    "Bupivacaine 0.5% with Epinephrine 1:200,000",
    "Amoxicillin",
    "Clindamycin",
    "Paracetamol (Acetaminophen)",
    "Ibuprofen"
];

const DrugInfoDisplay: React.FC<{ info: DrugInfo }> = ({ info }) => (
    <div className="space-y-5">
        <div><h3 className="text-2xl font-bold text-brand-primary">{info.name}</h3><p className="font-semibold text-text-secondary-dark">{info.class}</p></div>
        <div><h4 className="font-semibold text-lg text-text-primary-dark mb-2">Mechanism of Action</h4><p className="text-text-secondary-dark text-sm">{info.mechanism}</p></div>
        <div><h4 className="font-semibold text-lg text-text-primary-dark mb-2">Dental Indications</h4><ul className="list-disc list-inside space-y-1 text-text-secondary-dark text-sm">{info.dentalIndications.map((item, i) => <li key={i}>{item}</li>)}</ul></div>
        <div><h4 className="font-semibold text-lg text-text-primary-dark mb-2">Contraindications</h4><ul className="list-disc list-inside space-y-1 text-text-secondary-dark text-sm">{info.contraindications.map((item, i) => <li key={i}>{item}</li>)}</ul></div>
        <div><h4 className="font-semibold text-lg text-text-primary-dark mb-2">Common Side Effects</h4><ul className="list-disc list-inside space-y-1 text-text-secondary-dark text-sm">{info.sideEffects.map((item, i) => <li key={i}>{item}</li>)}</ul></div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-background-dark p-4 rounded-lg"><h4 className="font-semibold text-text-primary-dark mb-1">Adult Dosage</h4><p className="text-sm text-text-secondary-dark">{info.adultDosage}</p></div>
            <div className="bg-background-dark p-4 rounded-lg"><h4 className="font-semibold text-text-primary-dark mb-1">Pediatric Dosage</h4><p className="text-sm text-text-secondary-dark">{info.pediatricDosage}</p></div>
        </div>
        <div><h4 className="font-semibold text-lg text-text-primary-dark mb-2">Common Brand Names (India)</h4><div className="flex flex-wrap gap-2">{info.brandNames.map((item, i) => <span key={i} className="px-3 py-1 bg-background-dark rounded-full text-sm font-medium">{item}</span>)}</div></div>
    </div>
);

const PrescriptionDisplay: React.FC<{ details: PrescriptionDetails }> = ({ details }) => (
    <div className="space-y-2 text-sm">
        <p><strong>Drug:</strong> <span className="font-semibold text-text-primary-dark">{details.drugName}</span></p>
        <p><strong>Dosage:</strong> <span className="font-semibold text-text-primary-dark">{details.dosage}</span></p>
        <p><strong>Frequency:</strong> <span className="font-semibold text-text-primary-dark">{details.frequency}</span></p>
        <p><strong>Duration:</strong> <span className="font-semibold text-text-primary-dark">{details.duration}</span></p>
        <div><strong>Advice:</strong><ul className="list-disc list-inside ml-4 text-text-secondary-dark">{details.advice.map((item, i) => <li key={i}>{item}</li>)}</ul></div>
    </div>
);

const DosageResultDisplay: React.FC<{ result: DosageResult }> = ({ result }) => (
     <div className="space-y-4">
        <h3 className="text-2xl font-bold text-brand-primary">{result.drugName}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-background-dark p-4 rounded-lg">
                <p className="text-sm font-semibold text-text-secondary-dark">Max Recommended Dose</p>
                <p className="text-lg font-bold text-text-primary-dark">{result.maxRecommendedDose}</p>
            </div>
             <div className="bg-background-dark p-4 rounded-lg">
                <p className="text-sm font-semibold text-text-secondary-dark">Calculated Dose for Patient</p>
                <p className="text-lg font-bold text-text-primary-dark">{result.calculatedDose}</p>
            </div>
             {result.maxCartridges && (
                <div className="bg-background-dark p-4 rounded-lg md:col-span-2">
                    <p className="text-sm font-semibold text-text-secondary-dark">Maximum Cartridges (1.8mL)</p>
                    <p className="text-lg font-bold text-text-primary-dark">{result.maxCartridges}</p>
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


export const PharmaDex: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'lookup' | 'calculator' | 'assistant'>('lookup');
    
    // State for Drug Lookup
    const [drugQuery, setDrugQuery] = useState('');
    const [drugInfo, setDrugInfo] = useState<DrugInfo | null>(null);

    // State for Dosage Calculator
    const [doseDrugName, setDoseDrugName] = useState(commonDrugs[0]);
    const [weight, setWeight] = useState('');
    const [age, setAge] = useState('');
    const [dosageResult, setDosageResult] = useState<DosageResult | null>(null);

    // State for Prescription Assistant
    const [scenario, setScenario] = useState('');
    const [prescription, setPrescription] = useState<PrescriptionDetails | null>(null);

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    
    const clearResults = () => {
        setDrugInfo(null);
        setDosageResult(null);
        setPrescription(null);
        setError(null);
    }

    const handleTabChange = (tab: 'lookup' | 'calculator' | 'assistant') => {
        setActiveTab(tab);
        clearResults();
    }

    const handleSearch = useCallback(async () => {
        if (!drugQuery) return;
        setIsLoading(true); clearResults();
        try {
            const result = await getDrugInformation(drugQuery);
            if (result.error) throw new Error(result.error);
            setDrugInfo(result);
        } catch (e: any) { setError(e.message || "Failed to fetch drug information."); } finally { setIsLoading(false); }
    }, [drugQuery]);
    
    const handleCalculate = useCallback(async () => {
        if (!doseDrugName || !weight) { setError("Drug name and patient weight are required."); return; }
        setIsLoading(true); clearResults();
        try {
            const res = await calculateDrugDosage(doseDrugName, parseFloat(weight), age ? parseInt(age) : null);
            if (res.error) throw new Error(res.error);
            setDosageResult(res);
        } catch (e: any) { setError(e.message || "Failed to calculate dosage."); } finally { setIsLoading(false); }
    }, [doseDrugName, weight, age]);

    const handleGeneratePrescription = useCallback(async () => {
        if (!scenario) return;
        setIsLoading(true); clearResults();
        try {
            const result = await generatePrescription(scenario);
            if (result.error) throw new Error(result.error);
            setPrescription(result);
        } catch (e: any) { setError(e.message || "Failed to generate prescription."); } finally { setIsLoading(false); }
    }, [scenario]);
    
    const inputClass = "w-full bg-background-dark border border-border-dark rounded-lg p-3 text-text-primary-dark placeholder:text-text-secondary-dark focus:outline-none focus:ring-2 focus:ring-brand-primary";
    const labelClass = "block text-sm font-medium text-text-secondary-dark mb-2";

    const renderContent = () => {
        switch (activeTab) {
            case 'lookup': return drugInfo && <DrugInfoDisplay info={drugInfo} />;
            case 'calculator': return dosageResult && <DosageResultDisplay result={dosageResult} />;
            case 'assistant': return prescription && <PrescriptionDisplay details={prescription} />;
            default: return null;
        }
    };
    
    const anyResult = drugInfo || dosageResult || prescription;
    const disclaimer = drugInfo?.disclaimer || dosageResult?.disclaimer || (prescription ? "This is an AI-generated prescription suggestion and must be verified by a qualified professional." : null);

    return (
        <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8">
                <BookHeart className="mx-auto h-16 w-16 text-brand-primary mb-2" />
                <h1 className="text-4xl font-extrabold text-text-primary-dark">PharmaDex</h1>
                <p className="text-text-secondary-dark mt-2">Your comprehensive AI-Powered Dental Drug & Dosage Guide.</p>
            </div>
            
            <div className="bg-surface-dark p-6 rounded-lg shadow-lg border border-border-dark">
                <div className="border-b border-border-dark mb-6">
                    <nav className="-mb-px flex gap-6">
                        <button onClick={() => handleTabChange('lookup')} className={`py-3 px-1 border-b-2 text-sm font-semibold ${activeTab === 'lookup' ? 'border-brand-primary text-brand-primary' : 'border-transparent text-text-secondary-dark'}`}>Drug Lookup</button>
                        <button onClick={() => handleTabChange('calculator')} className={`py-3 px-1 border-b-2 text-sm font-semibold ${activeTab === 'calculator' ? 'border-brand-primary text-brand-primary' : 'border-transparent text-text-secondary-dark'}`}>Dosage Calculator</button>
                        <button onClick={() => handleTabChange('assistant')} className={`py-3 px-1 border-b-2 text-sm font-semibold ${activeTab === 'assistant' ? 'border-brand-primary text-brand-primary' : 'border-transparent text-text-secondary-dark'}`}>Prescription Assistant</button>
                    </nav>
                </div>

                {activeTab === 'lookup' && (<div className="flex items-center gap-2">
                    <input type="text" value={drugQuery} onChange={e => setDrugQuery(e.target.value)} onKeyPress={e => e.key === 'Enter' && handleSearch()} placeholder="Search for a drug (e.g., Amoxicillin)" className="flex-grow bg-background-dark p-3 rounded-md text-sm border border-border-dark" />
                    <button onClick={handleSearch} disabled={isLoading || !drugQuery} className="bg-brand-primary text-white font-semibold py-3 px-5 rounded-lg hover:bg-teal-500 disabled:opacity-50"><Search size={20}/></button>
                </div>)}
                
                {activeTab === 'calculator' && (<div className="space-y-4">
                    <div><label htmlFor="doseDrugName" className={labelClass}>Drug Name *</label><input list="common-drugs" id="doseDrugName" value={doseDrugName} onChange={e => setDoseDrugName(e.target.value)} className={inputClass} placeholder="e.g., Lidocaine 2%..." /><datalist id="common-drugs">{commonDrugs.map(drug => <option key={drug} value={drug} />)}</datalist></div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div><label htmlFor="weight" className={labelClass}>Patient Weight (kg) *</label><input type="number" id="weight" value={weight} onChange={e => setWeight(e.target.value)} placeholder="e.g., 70" className={inputClass} required /></div>
                        <div><label htmlFor="age" className={labelClass}>Patient Age (years)</label><input type="number" id="age" value={age} onChange={e => setAge(e.target.value)} placeholder="Optional, for pediatrics" className={inputClass} /></div>
                    </div>
                    <button onClick={handleCalculate} disabled={isLoading || !doseDrugName || !weight} className="w-full mt-2 bg-brand-primary text-white font-bold py-3 rounded-lg hover:bg-teal-500 disabled:opacity-50 flex items-center justify-center gap-2"><Calculator size={18} /> Calculate Dosage</button>
                </div>)}
                
                {activeTab === 'assistant' && (<div>
                    <label className={labelClass}>Clinical Scenario</label>
                    <textarea value={scenario} onChange={e => setScenario(e.target.value)} placeholder="Describe clinical scenario, e.g., 'Post-extraction pain for a 65kg adult with penicillin allergy'" rows={3} className="w-full bg-background-dark p-3 rounded-md text-sm border border-border-dark" />
                    <button onClick={handleGeneratePrescription} disabled={isLoading || !scenario} className="w-full mt-3 bg-brand-secondary text-background-dark font-bold py-2 rounded-lg hover:bg-amber-400 disabled:opacity-50 flex items-center justify-center gap-2">{isLoading ? <Spinner /> : <><Wand2 size={16}/> Generate Prescription</>}</button>
                </div>)}
            </div>

            {isLoading && <div className="text-center p-8"><Spinner/></div>}
            {error && <p className="text-red-400 text-center mt-4">{error}</p>}
            
            {anyResult && (
                <div className="bg-surface-dark p-6 rounded-lg border border-border-dark mt-6 animate-fade-in">
                    {disclaimer && <div className="p-4 bg-amber-900/50 border-l-4 border-brand-secondary text-amber-200 rounded-r-lg mb-6"><h4 className="font-bold flex items-center gap-2"><AlertTriangle size={18} /> Disclaimer</h4><p className="text-sm mt-1">{disclaimer}</p></div>}
                    {renderContent()}
                </div>
            )}
        </div>
    );
};