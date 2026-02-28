import React, { useState, useCallback } from 'react';
import { getEmergencyProtocol } from '../../services/geminiService';
import type { EmergencyProtocol } from '../../types';
import { Spinner } from '../common/Spinner';
import { ShieldAlert, LifeBuoy, Zap, HeartPulse, Brain, Droplets, Info, AlertTriangle, Pill, CheckSquare, XCircle, Bot, Search } from 'lucide-react';

const emergencyTypes = [
    { key: 'anaphylaxis', label: 'Anaphylaxis', icon: <Zap size={32} /> },
    { key: 'syncope', label: 'Syncope', icon: <LifeBuoy size={32} /> },
    { key: 'hypoglycemia', label: 'Hypoglycemia', icon: <Droplets size={32} /> },
    { key: 'seizure', label: 'Seizure', icon: <Brain size={32} /> },
    { key: 'angina', label: 'Angina Pectoris', icon: <HeartPulse size={32} /> },
    { key: 'asthma_attack', label: 'Asthma Attack', icon: <Zap size={32} /> },
];

const ProtocolDisplay: React.FC<{ protocol: EmergencyProtocol }> = ({ protocol }) => (
    <div className="bg-surface-dark p-6 rounded-lg border border-border-dark animate-fade-in">
        <h2 className="text-3xl font-bold text-brand-primary mb-4">{protocol.title}</h2>
        <div className="p-4 bg-amber-900/50 border-l-4 border-brand-secondary text-amber-200 rounded-r-lg mb-6">
            <h4 className="font-bold flex items-center gap-2"><AlertTriangle size={18} /> Disclaimer</h4>
            <p className="text-sm mt-1">{protocol.disclaimer}</p>
        </div>
        <div className="space-y-6">
            <div><h3 className="font-semibold text-lg text-text-primary-dark mb-2">Summary</h3><p className="text-text-secondary-dark">{protocol.summary}</p></div>
            <div><h3 className="font-semibold text-lg text-text-primary-dark mb-3 flex items-center gap-2"><Pill size={18} /> Required Drugs & Equipment</h3>
                <ul className="space-y-2">{protocol.drugs.map((drug, i) => (<li key={i} className="p-3 bg-background-dark rounded-md"><p className="font-semibold text-text-primary-dark">{drug.name}</p><p className="text-sm text-text-secondary-dark">{drug.dosage} via {drug.route}</p></li>))}</ul>
            </div>
            <div><h3 className="font-semibold text-lg text-text-primary-dark mb-3 flex items-center gap-2"><CheckSquare size={18} /> Step-by-Step Protocol</h3>
                <div className="space-y-3">{protocol.steps.map((step, i) => (<div key={i} className={`p-4 rounded-lg border-l-4 ${step.isCritical ? 'border-red-500 bg-red-500/10' : 'border-border-dark bg-background-dark'}`}>
                    <h4 className="font-bold text-text-primary-dark flex items-center gap-2">{step.isCritical && <AlertTriangle size={16} className="text-red-400" />} {i + 1}. {step.title}</h4>
                    <p className="text-sm text-text-secondary-dark mt-1 pl-2">{step.description}</p>
                </div>))}</div>
            </div>
            <div className="mt-6 pt-6 border-t border-border-dark">
                <h3 className="font-semibold text-lg text-text-primary-dark mb-3 flex items-center gap-2"><Info size={18}/> Universal Crisis Checklist</h3>
                <ul className="list-disc list-inside space-y-2 text-text-secondary-dark text-sm">
                    <li>Assess Airway, Breathing, Circulation (ABCs).</li>
                    <li>Position patient appropriately (e.g., supine for syncope).</li>
                    <li>Administer Oxygen (if indicated and available).</li>
                    <li>Call for medical assistance if condition deteriorates.</li>
                    <li>Monitor vital signs (pulse, blood pressure) continuously.</li>
                </ul>
            </div>
        </div>
    </div>
);

const QuickDrugReference: React.FC = () => {
    const drugs = [
        { name: 'Epinephrine (1:1000)', dose: '0.3-0.5 mg IM/SC', use: 'Anaphylaxis' },
        { name: 'Nitroglycerin', dose: '0.4 mg sublingual', use: 'Angina Pectoris' },
        { name: 'Oxygen', dose: '100% via mask', use: 'Most emergencies' },
        { name: 'Albuterol', dose: '2 puffs via inhaler', use: 'Asthma Attack' },
        { name: 'Glucose', dose: '15g oral gel/tablets', use: 'Hypoglycemia' },
        { name: 'Aspirin', dose: '325 mg chewed', use: 'Myocardial Infarction' },
    ];
    return (
        <div className="bg-surface-dark p-6 rounded-lg shadow-lg border border-border-dark mt-8">
            <h2 className="text-xl font-bold text-text-primary-dark mb-4">Emergency Drug Quick Reference</h2>
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                    <thead className="text-xs text-text-secondary-dark uppercase bg-background-dark">
                        <tr>
                            <th className="px-4 py-2">Drug</th>
                            <th className="px-4 py-2">Standard Adult Dose</th>
                            <th className="px-4 py-2">Primary Use</th>
                        </tr>
                    </thead>
                    <tbody className="text-text-secondary-dark">
                        {drugs.map(drug => (
                            <tr key={drug.name} className="border-b border-border-dark">
                                <td className="px-4 py-2 font-medium text-text-primary-dark">{drug.name}</td>
                                <td className="px-4 py-2">{drug.dose}</td>
                                <td className="px-4 py-2">{drug.use}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export const DentaGuard: React.FC = () => {
    const [selectedEmergency, setSelectedEmergency] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [protocol, setProtocol] = useState<EmergencyProtocol | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSelectEmergency = useCallback(async (emergency: string) => {
        if (!emergency.trim()) return;
        setSelectedEmergency(emergency);
        setIsLoading(true);
        setError(null);
        setProtocol(null);
        try {
            const result = await getEmergencyProtocol(emergency);
            if (result.error) throw new Error(result.error);
            setProtocol(result);
        } catch (e: any) {
            setError(e.message || "Failed to load protocol.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    const handleSearch = () => {
        handleSelectEmergency(searchQuery);
    };

    return (
        <div className="max-w-6xl mx-auto">
            <div className="text-center mb-8">
                <ShieldAlert className="mx-auto h-16 w-16 text-brand-primary mb-2" />
                <h1 className="text-4xl font-extrabold text-text-primary-dark">DentaGuard</h1>
                <p className="text-text-secondary-dark mt-2">AI-Powered Emergency Management Protocols for the Dental Clinic.</p>
            </div>

            <div className="bg-surface-dark p-6 rounded-lg shadow-lg border border-border-dark mb-8">
                <h2 className="text-xl font-bold text-text-primary-dark mb-4 text-center">Search for an Emergency Protocol</h2>
                <div className="flex items-center gap-2">
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        onKeyPress={e => e.key === 'Enter' && handleSearch()}
                        placeholder="e.g., 'Myocardial Infarction', 'Allergic Reaction to Latex'..."
                        className="flex-grow bg-background-dark border border-border-dark rounded-lg p-3 text-text-primary-dark"
                    />
                    <button onClick={handleSearch} disabled={isLoading || !searchQuery.trim()} className="bg-brand-secondary text-amber-900 font-bold py-3 px-6 rounded-lg hover:bg-amber-400 disabled:opacity-50">
                        <Search size={20}/>
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 space-y-4">
                    <h2 className="text-xl font-bold text-text-primary-dark">Quick Access Emergencies</h2>
                    {emergencyTypes.map(e => (
                        <button key={e.key} onClick={() => handleSelectEmergency(e.label)} className={`w-full p-4 rounded-lg flex items-center gap-4 text-left transition-colors border-2 ${selectedEmergency === e.label ? 'bg-brand-primary/10 border-brand-primary' : 'bg-surface-dark border-border-dark hover:bg-border-dark'}`}>
                            <div className={`p-2 rounded-full ${selectedEmergency === e.label ? 'text-brand-primary' : 'text-text-secondary-dark'}`}>{e.icon}</div>
                            <span className="font-semibold">{e.label}</span>
                        </button>
                    ))}
                </div>
                <div className="lg:col-span-2">
                    {isLoading && <div className="flex justify-center items-center h-full"><Spinner /></div>}
                    {error && <div className="p-4 bg-red-500/10 text-red-300 rounded-lg">{error}</div>}
                    {protocol && <ProtocolDisplay protocol={protocol} />}
                    {!protocol && !isLoading && !error && (
                        <div className="bg-surface-dark p-6 rounded-lg border border-border-dark h-full flex flex-col items-center justify-center text-center">
                            <Bot size={48} className="text-text-secondary-dark mb-4"/>
                            <p className="text-text-secondary-dark">Select a common emergency or search for a specific protocol to view the AI-generated management guide.</p>
                        </div>
                    )}
                </div>
            </div>
            
            <QuickDrugReference />
        </div>
    );
};