
import React, { useState, useMemo } from 'react';
import { useAdminData, AdminActionType } from './AdminDataContext';
import { AdminUser } from '../../types';
import { Table, TableRow, TableCell } from '../common/Table';
import { Modal } from '../common/Modal';
import { Search, Edit, UserX, UserCheck } from 'lucide-react';

const EditUserModal: React.FC<{ user: AdminUser; onClose: () => void; }> = ({ user, onClose }) => {
    const { dispatch } = useAdminData();
    const [role, setRole] = useState(user.role);
    const [status, setStatus] = useState(user.status);

    const handleSave = () => {
        const updatedUser = { ...user, role, status };
        dispatch({ type: AdminActionType.UPDATE_USER, payload: updatedUser });
        onClose();
    };

    return (
        <div className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-text-secondary-dark mb-1">Role</label>
                <select value={role} onChange={e => setRole(e.target.value as AdminUser['role'])} className="w-full bg-background-dark p-2 rounded-md border border-border-dark">
                    <option value="student">Student</option>
                    <option value="professional">Professional</option>
                    <option value="public">Public</option>
                    <option value="admin">Admin</option>
                </select>
            </div>
            <div>
                <label className="block text-sm font-medium text-text-secondary-dark mb-1">Status</label>
                <select value={status} onChange={e => setStatus(e.target.value as AdminUser['status'])} className="w-full bg-background-dark p-2 rounded-md border border-border-dark">
                    <option value="active">Active</option>
                    <option value="suspended">Suspended</option>
                </select>
            </div>
            <div className="flex justify-end gap-2 pt-4">
                <button onClick={onClose} className="bg-border-dark px-4 py-2 rounded-md font-semibold">Cancel</button>
                <button onClick={handleSave} className="bg-brand-primary text-white px-4 py-2 rounded-md font-semibold">Save Changes</button>
            </div>
        </div>
    );
};

export const UserManagement: React.FC = () => {
    const { state, dispatch } = useAdminData();
    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');
    const [editingUser, setEditingUser] = useState<AdminUser | null>(null);

    const filteredUsers = useMemo(() => {
        return state.users.filter(user => {
            const searchMatch = user.name.toLowerCase().includes(search.toLowerCase()) || user.email.toLowerCase().includes(search.toLowerCase());
            const roleMatch = roleFilter === 'all' || user.role === roleFilter;
            const statusMatch = statusFilter === 'all' || user.status === statusFilter;
            return searchMatch && roleMatch && statusMatch;
        });
    }, [state.users, search, roleFilter, statusFilter]);
    
    const handleToggleStatus = (user: AdminUser) => {
        const newStatus = user.status === 'active' ? 'suspended' : 'active';
        if(window.confirm(`Are you sure you want to change status to ${newStatus}?`)){
             dispatch({ type: AdminActionType.UPDATE_USER, payload: {...user, status: newStatus} });
        }
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-text-primary-dark">User Management</h1>
            <div className="bg-surface-dark p-4 rounded-lg border border-border-dark flex flex-wrap gap-4 items-center">
                <div className="relative flex-grow">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary-dark" size={18} />
                    <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder={`Search ${state.users.length} users...`} className="w-full bg-background-dark p-2 pl-10 rounded-md border border-border-dark"/>
                </div>
                <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)} className="bg-background-dark p-2 rounded-md border border-border-dark text-sm">
                    <option value="all">All Roles</option><option value="student">Student</option><option value="professional">Professional</option><option value="public">Public</option><option value="admin">Admin</option>
                </select>
                <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="bg-background-dark p-2 rounded-md border border-border-dark text-sm">
                    <option value="all">All Statuses</option><option value="active">Active</option><option value="suspended">Suspended</option>
                </select>
            </div>

            <Table headers={['User', 'Role', 'Status', 'Joined On', 'Actions']}>
                {filteredUsers.map(user => (
                    <TableRow key={user.id}>
                        <TableCell isPrimary>
                            <div className="flex items-center gap-3">
                                <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full"/>
                                <div>
                                    <p className="font-bold">{user.name}</p>
                                    <p className="text-xs text-text-secondary-dark">{user.email}</p>
                                </div>
                            </div>
                        </TableCell>
                        <TableCell><span className="capitalize px-2 py-1 bg-brand-primary/10 text-brand-primary rounded-full text-xs font-semibold">{user.role}</span></TableCell>
                        <TableCell>
                            <span className={`capitalize px-2 py-1 rounded-full text-xs font-semibold ${user.status === 'active' ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'}`}>
                                {user.status}
                            </span>
                        </TableCell>
                        <TableCell>{user.joinedDate}</TableCell>
                        <TableCell>
                            <div className="flex gap-2">
                                <button onClick={() => setEditingUser(user)} className="p-2 hover:bg-border-dark rounded-md" title="Edit Role/Status"><Edit size={16}/></button>
                                <button onClick={() => handleToggleStatus(user)} className="p-2 hover:bg-border-dark rounded-md" title={user.status === 'active' ? 'Suspend User' : 'Activate User'}>
                                    {user.status === 'active' ? <UserX size={16}/> : <UserCheck size={16}/>}
                                </button>
                            </div>
                        </TableCell>
                    </TableRow>
                ))}
            </Table>

            {editingUser && (
                <Modal isOpen={!!editingUser} onClose={() => setEditingUser(null)} title={`Edit User: ${editingUser.name}`}>
                    <EditUserModal user={editingUser} onClose={() => setEditingUser(null)} />
                </Modal>
            )}
        </div>
    );
};
