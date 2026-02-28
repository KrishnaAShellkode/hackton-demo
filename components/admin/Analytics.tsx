import React, { useMemo } from 'react';
import { useAdminData } from './AdminDataContext';
import { Users, DollarSign, MessageSquare, ShoppingCart, ArrowUp, ArrowDown } from 'lucide-react';
import { format, subMonths, isWithinInterval } from 'date-fns';

const StatCard: React.FC<{ title: string; value: string; icon: React.ReactNode; change?: number; }> = ({ title, value, icon, change }) => (
    <div className="bg-surface-dark p-5 rounded-lg shadow-sm border border-border-dark">
        <div className="flex items-center gap-4">
            <div className="p-3 rounded-full bg-border-dark text-brand-primary">{icon}</div>
            <div>
                <p className="text-sm text-text-secondary-dark">{title}</p>
                <p className="text-2xl font-bold text-text-primary-dark">{value}</p>
            </div>
        </div>
        {change !== undefined && (
            <div className={`mt-2 flex items-center text-xs font-semibold ${change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {change >= 0 ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
                {Math.abs(change)}% vs last month
            </div>
        )}
    </div>
);

const BarChart: React.FC<{ title: string, data: { label: string, value: number }[] }> = ({ title, data }) => {
    const maxValue = Math.max(...data.map(d => d.value), 1);
    return (
        <div className="bg-surface-dark p-6 rounded-lg shadow-sm border border-border-dark">
            <h3 className="text-lg font-semibold text-text-primary-dark mb-4">{title}</h3>
            <div className="h-64 flex items-end gap-3 text-center text-xs text-text-secondary-dark">
                {data.map(item => (
                    <div key={item.label} className="flex-1 flex flex-col items-center justify-end h-full gap-1" title={`${item.label}: ${item.value}`}>
                        <div className="w-full bg-brand-primary rounded-t-md hover:bg-teal-500" style={{ height: `${(item.value / maxValue) * 100}%` }}></div>
                        <span className="truncate">{item.label}</span>
                    </div>
                ))}
            </div>
        </div>
    )
}

const PieChart: React.FC<{ title: string, data: { label: string, value: number, color: string }[] }> = ({ title, data }) => {
    const total = data.reduce((acc, d) => acc + d.value, 0);
    if (total === 0) return <div className="flex items-center justify-center h-64 text-text-secondary-dark">No data available</div>;

    let accumulated = 0;
    const segments = data.map(d => {
        const percentage = d.value / total;
        const segment = { ...d, percentage, startAngle: accumulated };
        accumulated += percentage;
        return segment;
    });

    return (
        <div className="bg-surface-dark p-6 rounded-lg shadow-sm border border-border-dark">
            <h3 className="text-lg font-semibold text-text-primary-dark mb-4">{title}</h3>
            <div className="flex flex-col md:flex-row items-center gap-6">
                <svg viewBox="0 0 100 100" className="w-40 h-40 transform -rotate-90">
                    {segments.map(s => (
                        <circle key={s.label} r="25" cx="50" cy="50" fill="transparent" stroke={s.color} strokeWidth="50" strokeDasharray={`${s.percentage * 157} 157`} strokeDashoffset={-s.startAngle * 157} />
                    ))}
                </svg>
                <div className="flex-1 space-y-2 text-sm w-full">
                    {segments.map(s => (
                        <div key={s.label} className="flex items-center justify-between">
                            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full" style={{ backgroundColor: s.color }} /><span className="text-text-primary-dark capitalize">{s.label}</span></div>
                            <span className="font-semibold text-text-secondary-dark">{Math.round(s.percentage * 100)}%</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export const Analytics: React.FC = () => {
    const { state } = useAdminData();

    const monthlyData = useMemo(() => {
        const now = new Date();
        const revenueData: { label: string, value: number }[] = [];
        const userData: { label: string, value: number }[] = [];

        for (let i = 5; i >= 0; i--) {
            const date = subMonths(now, i);
            const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
            const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);
            const monthLabel = format(monthStart, 'MMM');

            const monthlyRevenue = state.orders
                .filter(o => o.status === 'Delivered' && isWithinInterval(new Date(o.date), { start: monthStart, end: monthEnd }))
                .reduce((sum, order) => sum + order.total, 0);
            
            const monthlyNewUsers = state.users
                .filter(u => isWithinInterval(new Date(u.joinedDate), { start: monthStart, end: monthEnd })).length;
            
            revenueData.push({ label: monthLabel, value: monthlyRevenue });
            userData.push({ label: monthLabel, value: monthlyNewUsers });
        }
        return { revenueData, userData };
    }, [state.orders, state.users]);

    const contentData = useMemo(() => {
        return [
            { label: 'DentoMedia Posts', value: state.posts.length, color: '#3b82f6' },
            { label: 'Job Listings', value: state.jobs.filter(j => j.status === 'approved').length, color: '#8b5cf6' },
            { label: 'Events', value: state.events.filter(e => e.status === 'approved').length, color: '#ec4899' },
            { label: 'Directory Entries', value: state.directoryEntries.filter(d => d.status === 'approved').length, color: '#f59e0b' },
        ];
    }, [state.posts, state.jobs, state.events, state.directoryEntries]);

    const activeUsers = useMemo(() => state.users.filter(u => u.status === 'active').length, [state.users]);
    const avgOrderValue = useMemo(() => {
        const deliveredOrders = state.orders.filter(o => o.status === 'Delivered');
        if (deliveredOrders.length === 0) return 0;
        const totalRevenue = deliveredOrders.reduce((sum, order) => sum + order.total, 0);
        return totalRevenue / deliveredOrders.length;
    }, [state.orders]);

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-text-primary-dark">App Analytics</h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Active Users" value={activeUsers.toString()} icon={<Users />} />
                <StatCard title="Total Revenue (All Time)" value={`₹${state.orders.filter(o => o.status === 'Delivered').reduce((sum, order) => sum + order.total, 0).toLocaleString('en-IN')}`} icon={<DollarSign />} />
                <StatCard title="Total Orders" value={state.orders.length.toString()} icon={<ShoppingCart />} />
                <StatCard title="Avg. Order Value" value={`₹${avgOrderValue.toFixed(2)}`} icon={<DollarSign />} />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                 <BarChart title="Monthly Revenue (Last 6 Months)" data={monthlyData.revenueData} />
                 <BarChart title="New User Signups (Last 6 Months)" data={monthlyData.userData} />
            </div>
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <PieChart title="Content Distribution" data={contentData} />
             </div>
        </div>
    );
};
