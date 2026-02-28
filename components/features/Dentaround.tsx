
import React, { useState, useCallback } from 'react';
import { Event } from '../../types';
import { findDentalEvents } from '../../services/geminiService';
import { Spinner } from '../common/Spinner';
import { Search, Calendar, MapPin, AlertTriangle, Plus } from 'lucide-react';
import { Modal } from '../common/Modal';

const eventTypes = ['All', 'Conference', 'Workshop', 'CDE Program', 'Webinar'];

const EventCard: React.FC<{ event: Event }> = ({ event }) => (
    <div className="bg-surface-dark rounded-lg shadow-md border border-border-dark overflow-hidden flex flex-col aurora-border-glow animate-fade-in">
        <div className="p-6 flex-grow">
            <div className="flex justify-between items-start">
                 <span className={`text-xs font-bold uppercase px-2 py-1 rounded-full ${event.status === 'pending' ? 'bg-yellow-500/20 text-yellow-300' : 'text-brand-primary bg-brand-primary/20'}`}>{event.status === 'pending' ? 'Pending Approval' : event.type}</span>
            </div>
            <h3 className="text-xl font-bold mt-2 text-text-primary-dark">
                <a href={event.url} target="_blank" rel="noopener noreferrer" className="hover:underline">{event.title}</a>
            </h3>
            <div className="text-text-secondary-dark mt-2 text-sm space-y-1">
                <p><Calendar size={14} className="inline-block mr-2 w-4" />{event.date}</p>
                <p><MapPin size={14} className="inline-block mr-2 w-4" />{event.location}</p>
            </div>
            <p className="text-text-secondary-dark mt-4 text-sm flex-grow">{event.description}</p>
        </div>
        <div className="bg-background-dark p-4 flex justify-end items-center border-t border-border-dark">
            <a href={event.url} target="_blank" rel="noopener noreferrer" className="text-brand-primary font-semibold hover:underline">
                View Details & Register
            </a>
        </div>
    </div>
);

const SubmissionModal: React.FC<{ isOpen: boolean; onClose: () => void; }> = ({ isOpen, onClose }) => {
    const [formData, setFormData] = useState({ title: '', date: '', location: '', description: '', type: 'Conference' as Event['type'], url: '' });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        console.log("Submitting event:", formData);
        alert('Your event has been submitted for review. It will appear on the board once approved by an administrator.');
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Submit an Event">
            <form onSubmit={handleSubmit} className="space-y-4">
                <input name="title" value={formData.title} onChange={handleChange} placeholder="Event Title" className="w-full bg-background-dark p-2 rounded-md" required />
                <input name="date" value={formData.date} onChange={handleChange} placeholder="Date (e.g., October 15-17, 2024)" className="w-full bg-background-dark p-2 rounded-md" required />
                <input name="location" value={formData.location} onChange={handleChange} placeholder="Location (e.g., Online or City, Country)" className="w-full bg-background-dark p-2 rounded-md" required />
                <textarea name="description" value={formData.description} onChange={handleChange} placeholder="Event Description" className="w-full bg-background-dark p-2 rounded-md" rows={3} required />
                <select name="type" value={formData.type} onChange={handleChange} className="w-full bg-background-dark p-2 rounded-md">
                    {eventTypes.filter(t => t !== 'All').map(type => <option key={type} value={type}>{type}</option>)}
                     <option value="Other">Other</option>
                </select>
                <input name="url" value={formData.url} onChange={handleChange} placeholder="Event URL" className="w-full bg-background-dark p-2 rounded-md" type="url" required />
                <div className="flex justify-end gap-2 pt-2">
                    <button type="button" onClick={onClose} className="bg-border-dark px-4 py-2 rounded-md font-semibold">Cancel</button>
                    <button type="submit" className="bg-brand-primary text-white px-4 py-2 rounded-md font-semibold">Submit for Review</button>
                </div>
            </form>
        </Modal>
    );
};


export const Dentaround: React.FC = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [eventType, setEventType] = useState('All');
    const [searchResults, setSearchResults] = useState<Event[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleSearch = useCallback(async () => {
        if (!searchQuery.trim()) return;
        setIsLoading(true); 
        setError(null); 
        setSearchResults([]);
        try {
            const results = await findDentalEvents(searchQuery, eventType === 'All' ? '' : eventType);
            if (Array.isArray(results)) {
                setSearchResults(results.filter(event => event.status === 'approved'));
            } else {
                throw new Error((results as any).error || 'Failed to find events.');
            }
        } catch (err: any) { 
            setError(err.message || 'An error occurred while finding events.');
        } finally { 
            setIsLoading(false); 
        }
    }, [searchQuery, eventType]);

    const renderSearchBar = () => (
        <div className="bg-surface-dark p-4 rounded-lg mb-6 border border-border-dark shadow-sm">
            <div className="flex flex-col md:flex-row items-center gap-4">
                <div className="relative flex-grow w-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary-dark" />
                    <input type="text" placeholder="Search for events, e.g., 'implant workshops in Delhi'" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} onKeyPress={e => e.key === 'Enter' && handleSearch()} className="w-full bg-background-dark border border-border-dark rounded-lg p-3 pl-10 text-text-primary-dark placeholder:text-text-secondary-dark focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                </div>
                <select value={eventType} onChange={e => setEventType(e.target.value)} className="w-full md:w-auto bg-background-dark border border-border-dark rounded-lg p-3 text-text-primary-dark focus:outline-none focus:ring-2 focus:ring-brand-primary">
                    {eventTypes.map(type => <option key={type} value={type}>{type}</option>)}
                </select>
                <button onClick={handleSearch} disabled={isLoading} className="w-full md:w-auto bg-brand-primary px-6 py-3 rounded-lg text-white font-semibold hover:bg-teal-500 transition-colors disabled:bg-teal-800 disabled:cursor-not-allowed flex items-center justify-center">
                    {isLoading ? <Spinner /> : <span>Find Events</span>}
                </button>
                 <button onClick={() => setIsModalOpen(true)} className="w-full md:w-auto bg-brand-secondary text-background-dark px-4 py-3 rounded-lg font-semibold hover:bg-amber-400 transition-colors flex items-center justify-center gap-2">
                    <Plus size={20} /> Submit Event
                </button>
            </div>
        </div>
    );
    
    const renderSearchView = () => (
        <>
            {renderSearchBar()}
            {isLoading && <div className="flex justify-center p-8"><Spinner /></div>}
            {error && <div className="bg-red-900/20 border border-red-500 text-red-300 p-4 rounded-lg flex items-center gap-4"><AlertTriangle /><div><h3 className="font-bold">An Error Occurred</h3><p>{error}</p></div></div>}
            {!isLoading && searchResults.length === 0 && !error && (
                <div className="text-center p-10 bg-surface-dark/50 rounded-lg border-2 border-dashed border-border-dark">
                    <Calendar className="mx-auto h-16 w-16 text-slate-600 mb-4" />
                    <h3 className="text-2xl font-bold text-text-primary-dark">Discover Dental Events</h3>
                    <p className="mt-2 text-text-secondary-dark">Use the search bar above to find events relevant to your interests.</p>
                </div>
            )}
            {searchResults.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {searchResults.map(event => <EventCard key={event.id} event={event} />)}
                </div>
            )}
        </>
    );

    return (
        <div className="max-w-7xl mx-auto">
            <div className="text-center mb-6">
                <h2 className="text-3xl font-bold text-text-primary-dark">DentAround</h2>
                <p className="text-text-secondary-dark mt-2">Discover and attend professional dental events.</p>
            </div>

            <div className="animate-fade-in">
                {renderSearchView()}
            </div>
             <SubmissionModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
        </div>
    );
};
