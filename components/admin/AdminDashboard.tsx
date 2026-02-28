import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { AdminDataProvider } from './AdminDataContext';
import { AdminLayout } from './AdminLayout';
import { Overview } from './Overview';
import { UserManagement } from './UserManagement';
import { ContentManagement } from './ContentManagement';
import { StoreManagement } from './StoreManagement';
import { Analytics } from './Analytics';

export const AdminDashboard: React.FC = () => {
    return (
        <AdminDataProvider>
            <Routes>
                <Route element={<AdminLayout />}>
                    <Route path="/" element={<Overview />} />
                    <Route path="users" element={<UserManagement />} />
                    <Route path="content" element={<ContentManagement />} />
                    <Route path="store" element={<StoreManagement />} />
                    <Route path="analytics" element={<Analytics />} />
                </Route>
            </Routes>
        </AdminDataProvider>
    );
};