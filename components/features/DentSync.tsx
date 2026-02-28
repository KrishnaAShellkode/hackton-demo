
import React, { useState } from 'react';
import { Routes, Route, NavLink, Outlet, Navigate } from 'react-router-dom';
import { ActionType, ICONS, ROUTES, Shortcut, PREDEFINED_SHORTCUTS, Prescription } from './dentsync/data';
import { AppProvider, useAppContext } from './dentsync/common';
import { DashboardView } from './dentsync/DashboardView';
import { PatientsListView } from './dentsync/PatientsListView';
import { AppointmentsView } from './dentsync/AppointmentsView';
import { FinancialsView } from './dentsync/FinancialsView';
import { X } from 'lucide-react';

const DentSyncSidebar: React.FC = () => {
  const { state } = useAppContext();
  const navItems = [
    { path: ROUTES.DASHBOARD, label: 'Dashboard', icon: ICONS.dashboard },
    { path: ROUTES.PATIENTS, label: 'Patients', icon: ICONS.patients },
    { path: ROUTES.APPOINTMENTS, label: 'Appointments', icon: ICONS.appointments },
    { path: ROUTES.FINANCIALS, label: 'Financials', icon: ICONS.financials },
    { path: ROUTES.SETTINGS, label: 'Settings', icon: ICONS.settings },
  ];

  return (
    <div className="flex flex-col bg-surface-dark text-slate-100 rounded-lg shadow-sm overflow-hidden border border-border-dark">
      <div className="flex items-center gap-3 p-4 border-b border-border-dark">
        <div className="p-2 bg-brand-primary/20 rounded-lg text-brand-primary">
            {ICONS.clinic}
        </div>
        <span className="text-xl font-bold text-white">{state.clinicName}</span>
      </div>
      <nav className="flex-1 p-2 space-y-1">
        {navItems.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '' || item.path === 'dashboard'}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-md px-3 py-2.5 text-base font-semibold transition-colors ${
                isActive
                  ? 'bg-background-dark text-brand-primary'
                  : 'text-slate-300 hover:bg-border-dark hover:text-white'
              }`
            }
          >
            {item.icon}
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
};

const DentSyncContentLayout: React.FC = () => (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        <aside className="lg:col-span-1 lg:sticky top-24">
            <DentSyncSidebar />
        </aside>
        <div className="lg:col-span-3">
            <Outlet />
        </div>
    </div>
);

type ShortcutCategory = 'notes' | 'prescriptions' | 'billing' | 'doctors';

const ShortcutManager: React.FC<{
  title: string;
  category: ShortcutCategory;
  predefined: readonly any[];
  custom: Shortcut[];
  onDelete: (id: string) => void;
  form: React.ReactNode;
  renderValue: (value: any) => React.ReactNode;
}> = ({ title, predefined, custom, onDelete, form, renderValue }) => {
  return (
    <div className="bg-surface-dark p-6 rounded-lg shadow-sm border border-border-dark">
      <h3 className="text-lg font-semibold text-text-primary-dark mb-4">{title}</h3>
      <div className="space-y-3">
        <h4 className="text-sm font-medium text-text-secondary-dark">Predefined Shortcuts</h4>
        <div className="flex flex-wrap gap-2">
          {predefined.map((item, index) => (
            <span key={index} className="px-3 py-1 bg-border-dark text-text-secondary-dark rounded-full text-sm">
              {typeof item === 'object' ? item.description || item.medication || item : item}
            </span>
          ))}
        </div>
        
        <hr className="my-4 border-border-dark"/>

        <h4 className="text-sm font-medium text-text-secondary-dark">Your Custom Shortcuts</h4>
         <div className="flex flex-wrap gap-2">
            {custom.map(item => (
                <div key={item.id} className="flex items-center gap-1 pl-3 pr-1 py-1 bg-brand-primary/20 text-brand-primary rounded-full text-sm">
                    {renderValue(item.value)}
                    <button onClick={() => onDelete(item.id)} className="text-teal-400 hover:text-white p-1 rounded-full hover:bg-teal-500">
                      <X size={14} />
                    </button>
                </div>
            ))}
        </div>
        
        <div className="pt-2">{form}</div>
      </div>
    </div>
  );
};

const SettingsView: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const [clinicName, setClinicName] = useState(state.clinicName);
  const [contact, setContact] = useState(state.clinicContactNumber);
  const [shortcutForms, setShortcutForms] = useState({
      notes: '', doctors: '', 
      billing: { description: '', amount: '' },
      prescriptions: { medication: '', dosage: '', frequency: '', drugType: '' }
  });
  
  const handleSettingsSave = () => {
    dispatch({ type: ActionType.UPDATE_SETTINGS, payload: { clinicName, clinicContactNumber: contact } });
    alert('Settings saved!');
  };

  const handleShortcutAdd = (category: ShortcutCategory, value: any) => {
      const newShortcut: Shortcut = { id: Date.now().toString(), category, value: value } as Shortcut;
      dispatch({ type: ActionType.ADD_SHORTCUT, payload: newShortcut });
  };

  const handleDeleteShortcut = (id: string) => dispatch({ type: ActionType.DELETE_SHORTCUT, payload: { id } });

  return (
    <div className="space-y-6">
        <h1 className="text-3xl font-bold text-text-primary-dark">Settings</h1>
        <div className="bg-surface-dark p-6 rounded-lg shadow-sm border border-border-dark">
            <h2 className="text-xl font-semibold text-text-primary-dark mb-4">Clinic Information</h2>
            <div className="space-y-4">
                <input type="text" value={clinicName} onChange={e=>setClinicName(e.target.value)} placeholder="Clinic Name" className="w-full bg-background-dark p-2 rounded-md"/>
                <input type="text" value={contact} onChange={e=>setContact(e.target.value)} placeholder="Contact Number for WhatsApp" className="w-full bg-background-dark p-2 rounded-md"/>
            </div>
            <div className="mt-4 flex justify-end">
                <button onClick={handleSettingsSave} className="bg-brand-primary text-white font-semibold py-2 px-4 rounded-lg">Save Settings</button>
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <ShortcutManager title="Note Shortcuts" category="notes" predefined={PREDEFINED_SHORTCUTS.notes} 
                custom={state.shortcuts.filter(s => s.category === 'notes')} onDelete={handleDeleteShortcut}
                renderValue={v => <span>{v}</span>}
                form={<div className="flex gap-2"><input value={shortcutForms.notes} onChange={e=>setShortcutForms(p=>({...p,notes:e.target.value}))} className="flex-1 bg-background-dark p-2 rounded-md text-sm" placeholder="Add note shortcut"/><button onClick={() => { handleShortcutAdd('notes', shortcutForms.notes); setShortcutForms(p=>({...p,notes:''})); }} className="bg-brand-primary p-2 rounded-md text-white">{ICONS.add}</button></div>}
            />
            <ShortcutManager title="Doctor Shortcuts" category="doctors" predefined={PREDEFINED_SHORTCUTS.doctors} 
                custom={state.shortcuts.filter(s => s.category === 'doctors')} onDelete={handleDeleteShortcut}
                renderValue={v => <span>{v}</span>}
                form={<div className="flex gap-2"><input value={shortcutForms.doctors} onChange={e=>setShortcutForms(p=>({...p,doctors:e.target.value}))} className="flex-1 bg-background-dark p-2 rounded-md text-sm" placeholder="Add doctor name"/><button onClick={() => { handleShortcutAdd('doctors', shortcutForms.doctors); setShortcutForms(p=>({...p,doctors:''})); }} className="bg-brand-primary p-2 rounded-md text-white">{ICONS.add}</button></div>}
            />
             <ShortcutManager title="Billing Shortcuts" category="billing" predefined={PREDEFINED_SHORTCUTS.billing} 
                custom={state.shortcuts.filter(s => s.category === 'billing')} onDelete={handleDeleteShortcut}
                renderValue={(v: {description: string, amount: number}) => <span>{v.description} (₹{v.amount})</span>}
                form={<div className="flex gap-2"><input value={shortcutForms.billing.description} onChange={e=>setShortcutForms(p=>({...p,billing:{...p.billing, description: e.target.value}}))} className="flex-1 bg-background-dark p-2 rounded-md text-sm" placeholder="Description"/><input type="number" value={shortcutForms.billing.amount} onChange={e=>setShortcutForms(p=>({...p,billing:{...p.billing, amount: e.target.value}}))} className="w-24 bg-background-dark p-2 rounded-md text-sm" placeholder="Amount"/><button onClick={() => { handleShortcutAdd('billing', { description: shortcutForms.billing.description, amount: Number(shortcutForms.billing.amount)}); setShortcutForms(p=>({...p,billing:{description:'', amount:''}})); }} className="bg-brand-primary p-2 rounded-md text-white">{ICONS.add}</button></div>}
            />
             <ShortcutManager title="Prescription Shortcuts" category="prescriptions" predefined={PREDEFINED_SHORTCUTS.prescriptions} 
                custom={state.shortcuts.filter(s => s.category === 'prescriptions')} onDelete={handleDeleteShortcut}
                renderValue={(v: Partial<Omit<Prescription, 'id'>>) => <span>{v.medication} {v.dosage}</span>}
                form={<div className="space-y-2"><input value={shortcutForms.prescriptions.medication} onChange={e=>setShortcutForms(p=>({...p,prescriptions:{...p.prescriptions, medication: e.target.value}}))} className="w-full bg-background-dark p-2 rounded-md text-sm" placeholder="Medication"/><div className="flex gap-2"><input value={shortcutForms.prescriptions.dosage} onChange={e=>setShortcutForms(p=>({...p,prescriptions:{...p.prescriptions, dosage: e.target.value}}))} className="flex-1 bg-background-dark p-2 rounded-md text-sm" placeholder="Dosage"/><input value={shortcutForms.prescriptions.drugType} onChange={e=>setShortcutForms(p=>({...p,prescriptions:{...p.prescriptions, drugType: e.target.value}}))} className="flex-1 bg-background-dark p-2 rounded-md text-sm" placeholder="Drug Type"/><button onClick={() => { handleShortcutAdd('prescriptions', shortcutForms.prescriptions); setShortcutForms(p=>({...p,prescriptions:{medication:'', dosage:'', frequency:'', drugType:''}})); }} className="bg-brand-primary p-2 rounded-md text-white">{ICONS.add}</button></div></div>}
            />
        </div>
    </div>
  );
};

export const DentSync: React.FC = () => {
    return (
        <AppProvider>
            <Routes>
                <Route path="/" element={<DentSyncContentLayout />}>
                    <Route index element={<Navigate to={ROUTES.DASHBOARD} replace />} />
                    <Route path={ROUTES.DASHBOARD} element={<DashboardView />} />
                    <Route path={`${ROUTES.PATIENTS}/*`} element={<PatientsListView />} />
                    <Route path={ROUTES.APPOINTMENTS} element={<AppointmentsView />} />
                    <Route path={ROUTES.FINANCIALS} element={<FinancialsView />} />
                    <Route path={ROUTES.SETTINGS} element={<SettingsView />} />
                </Route>
            </Routes>
        </AppProvider>
    );
};
