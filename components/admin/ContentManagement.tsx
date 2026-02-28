import React, { useState, useMemo } from 'react';
import { useAdminData, AdminActionType } from './AdminDataContext';
import { Post, Job, Event, DirectoryEntry } from '../../types';
import { Table, TableRow, TableCell } from '../common/Table';
import { Search, Trash2, CheckCircle, XCircle, Edit } from 'lucide-react';

type SubmissionItem = Job | Event | DirectoryEntry;
type ItemType = 'job' | 'event' | 'directory';

const SubmissionTable: React.FC<{
    items: SubmissionItem[];
    itemType: ItemType;
    onUpdateStatus: (id: string | number, status: 'approved' | 'rejected') => void;
    onDelete: (id: string | number) => void;
}> = ({ items, itemType, onUpdateStatus, onDelete }) => {
    
    const renderItemDetails = (item: SubmissionItem) => {
        switch (itemType) {
            case 'job':
                const job = item as Job;
                return <p className="max-w-md truncate">{job.company} - {job.location}</p>;
            case 'event':
                const event = item as Event;
                return <p className="max-w-md truncate">{event.date} - {event.location}</p>;
            case 'directory':
                 const entry = item as DirectoryEntry;
                return <p className="max-w-md truncate">{entry.specialty} - {entry.location}</p>;
            default:
                return null;
        }
    }
    
    if (items.length === 0) {
        return <p className="text-center py-8 text-text-secondary-dark">No pending submissions.</p>
    }
    
    return (
        <Table headers={['Title / Name', 'Details', 'Submitted By', 'Actions']}>
            {items.map(item => (
                <TableRow key={item.id}>
                    <TableCell isPrimary>
                        {'title' in item ? item.title : 'name' in item ? item.name : ''}
                    </TableCell>
                    <TableCell>{renderItemDetails(item)}</TableCell>
                    <TableCell>{item.submittedBy || 'Unknown'}</TableCell>
                    <TableCell>
                        <div className="flex gap-2">
                             <button onClick={() => onUpdateStatus(item.id, 'approved')} className="p-2 hover:bg-border-dark rounded-md text-green-400" title="Approve"><CheckCircle size={16}/></button>
                             <button onClick={() => alert('Edit functionality is a larger feature and not implemented in this step.')} className="p-2 hover:bg-border-dark rounded-md" title="Edit & Approve"><Edit size={16}/></button>
                             <button onClick={() => onUpdateStatus(item.id, 'rejected')} className="p-2 hover:bg-border-dark rounded-md text-yellow-400" title="Reject (will be hidden)"><XCircle size={16}/></button>
                             <button onClick={() => onDelete(item.id)} className="p-2 hover:bg-border-dark rounded-md text-red-400" title="Delete Permanently"><Trash2 size={16}/></button>
                        </div>
                    </TableCell>
                </TableRow>
            ))}
        </Table>
    );
};


export const ContentManagement: React.FC = () => {
    const { state, dispatch } = useAdminData();
    const [activeTab, setActiveTab] = useState('posts');
    const [search, setSearch] = useState('');

    const filteredPosts = useMemo(() => {
        return state.posts.filter(post => 
            post.author.toLowerCase().includes(search.toLowerCase()) || 
            post.content.toLowerCase().includes(search.toLowerCase())
        );
    }, [state.posts, search]);

    const handleDeletePost = (post: Post) => {
        if(window.confirm(`Are you sure you want to delete this post by ${post.author}?`)) {
            dispatch({ type: AdminActionType.DELETE_POST, payload: { id: post.id } });
        }
    };
    
    const pendingJobs = useMemo(() => state.jobs.filter(j => j.status === 'pending'), [state.jobs]);
    const pendingEvents = useMemo(() => state.events.filter(e => e.status === 'pending'), [state.events]);
    const pendingDirectory = useMemo(() => state.directoryEntries.filter(d => d.status === 'pending'), [state.directoryEntries]);

    const handleUpdateStatus = (itemType: ItemType, id: string | number, status: 'approved' | 'rejected') => {
        dispatch({ type: AdminActionType.UPDATE_SUBMISSION, payload: { itemType, id, status } });
    };

    const handleDelete = (itemType: ItemType, id: string | number) => {
        if(window.confirm(`Are you sure you want to permanently delete this submission?`)) {
            dispatch({ type: AdminActionType.DELETE_SUBMISSION, payload: { itemType, id } });
        }
    };
    
    const tabs = [
        { id: 'posts', label: `DentoMedia Posts (${state.posts.length})` },
        { id: 'jobs', label: `Job Submissions (${pendingJobs.length})` },
        { id: 'events', label: `Event Submissions (${pendingEvents.length})` },
        { id: 'directory', label: `Directory Submissions (${pendingDirectory.length})` },
    ];

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-text-primary-dark">Content Management & Moderation</h1>

            <div className="border-b border-border-dark">
                <nav className="-mb-px flex gap-6">
                    {tabs.map(tab => (
                        <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`py-3 px-1 border-b-2 text-sm font-semibold ${activeTab === tab.id ? 'border-brand-primary text-brand-primary' : 'border-transparent text-text-secondary-dark'}`}>{tab.label}</button>
                    ))}
                </nav>
            </div>
            
            {activeTab === 'posts' && (
                <div className="space-y-4">
                    <div className="bg-surface-dark p-4 rounded-lg border border-border-dark flex flex-wrap gap-4 items-center">
                        <div className="relative flex-grow">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary-dark" size={18} />
                            <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder={`Search ${state.posts.length} posts...`} className="w-full bg-background-dark p-2 pl-10 rounded-md border border-border-dark"/>
                        </div>
                    </div>
                    <Table headers={['Author', 'Content Preview', 'Posted On', 'Forum', 'Actions']}>
                        {filteredPosts.map(post => (
                            <TableRow key={post.id}>
                                <TableCell isPrimary>
                                    <div className="flex items-center gap-3">
                                        <img src={post.avatar} alt={post.author} className="w-10 h-10 rounded-full"/>
                                        <p className="font-bold">{post.author}</p>
                                    </div>
                                </TableCell>
                                <TableCell><p className="max-w-md truncate">{post.content}</p></TableCell>
                                <TableCell>{post.time}</TableCell>
                                <TableCell>{post.forumId || 'N/A'}</TableCell>
                                <TableCell>
                                    <button onClick={() => handleDeletePost(post)} className="p-2 hover:bg-border-dark rounded-md text-red-400" title="Delete Post"><Trash2 size={16}/></button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </Table>
                </div>
            )}
            
            {activeTab === 'jobs' && <SubmissionTable items={pendingJobs} itemType="job" onUpdateStatus={(id, status) => handleUpdateStatus('job', id, status)} onDelete={(id) => handleDelete('job', id)} />}
            {activeTab === 'events' && <SubmissionTable items={pendingEvents} itemType="event" onUpdateStatus={(id, status) => handleUpdateStatus('event', id, status)} onDelete={(id) => handleDelete('event', id)} />}
            {activeTab === 'directory' && <SubmissionTable items={pendingDirectory} itemType="directory" onUpdateStatus={(id, status) => handleUpdateStatus('directory', id, status)} onDelete={(id) => handleDelete('directory', id)} />}

        </div>
    );
};