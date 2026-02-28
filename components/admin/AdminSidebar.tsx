import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, MessageSquare, ShoppingCart, BarChart2, Settings, Home, FileCheck2 } from 'lucide-react';

const NavItem: React.FC<{ to: string; icon: React.ReactNode; label: string }> = ({ to, icon, label }) => (
  <NavLink
    to={to}
    end={to === "/admin"}
    className={({ isActive }) =>
      `flex items-center gap-3 rounded-md px-3 py-2.5 text-base font-semibold transition-colors ${
        isActive
          ? 'bg-brand-primary/10 text-brand-primary'
          : 'text-slate-300 hover:bg-surface-dark hover:text-white'
      }`
    }
  >
    {icon}
    <span>{label}</span>
  </NavLink>
);

export const AdminSidebar: React.FC = () => {
  return (
    <aside className="w-64 bg-surface-dark flex-shrink-0 flex flex-col border-r border-border-dark">
      <div className="flex items-center justify-center h-16 border-b border-border-dark flex-shrink-0 px-4">
        <svg width="32" height="32" viewBox="0 0 24 24" className="text-brand-primary">
          <path fill="currentColor" d="M17 2H7c-1.1 0-2 .9-2 2v5c0 1.66 1.34 3 3 3h1.34c.48 0 .93.2 1.25.53A3.991 3.991 0 0 0 12 14a3.991 3.991 0 0 0 1.41-1.47c.32-.33.77-.53 1.25-.53H16c1.66 0 3-1.34 3-3V4c0-1.1-.9-2-2-2zm-3 15.5c-1.18 1.18-3.03 1.18-4.2 0l-.8-.8c-.39-.39-1.02-.39-1.41 0s-.39 1.02 0 1.41l.8.8c1.95 1.95 5.12 1.95 7.07 0l.8-.8c.39-.39.39-1.02 0-1.41s-1.02-.39-1.41 0l-.8.8z"/>
        </svg>
        <h1 className="text-xl font-bold text-text-primary-dark ml-2 tracking-tighter">Admin Panel</h1>
      </div>
      <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
        <NavItem to="/admin" icon={<LayoutDashboard size={20} />} label="Overview" />
        <NavItem to="/admin/users" icon={<Users size={20} />} label="User Management" />
        <NavItem to="/admin/content" icon={<FileCheck2 size={20} />} label="Content & Submissions" />
        <NavItem to="/admin/store" icon={<ShoppingCart size={20} />} label="Store Management" />
        <NavItem to="/admin/analytics" icon={<BarChart2 size={20} />} label="Analytics" />
      </nav>
      <div className="p-2 border-t border-border-dark">
        <NavItem to="/" icon={<Home size={20} />} label="Back to App" />
        <NavItem to="/admin/settings" icon={<Settings size={20} />} label="System Settings" />
      </div>
    </aside>
  );
};