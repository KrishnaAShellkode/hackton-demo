import React, { useMemo } from 'react';
import { useAdminData } from './AdminDataContext';
import { Users, DollarSign, MessageSquare, ShoppingCart } from 'lucide-react';

const StatCard: React.FC<{ title: string; value: string; icon: React.ReactNode; color: string; }> = ({ title, value, icon, color }) => (
    <div className="bg-surface-dark p-6 rounded-lg shadow-sm border border-border-dark flex items-center gap-4">
        <div className={`p-3 rounded-full ${color}`}>{icon}</div>
        <div>
            <p className="text-sm text-text-secondary-dark">{title}</p>
            <p className="text-2xl font-bold text-text-primary-dark">{value}</p>
        </div>
    </div>
);

const Chart: React.FC<{ title: string, data: { label: string, value: number }[], color: string }> = ({ title, data, color }) => {
    const maxValue = Math.max(...data.map(d => d.value), 1);
    return (
        <div className="bg-surface-dark p-6 rounded-lg shadow-sm border border-border-dark">
            <h3 className="text-lg font-semibold text-text-primary-dark mb-4">{title}</h3>
            <div className="h-48 flex items-end gap-2 text-center text-xs text-text-secondary-dark">
                {data.map(item => (
                    <div key={item.label} className="flex-1 flex flex-col items-center justify-end h-full gap-1" title={`${item.label}: ${item.value}`}>
                        <div className={`w-full ${color} rounded-t-md`} style={{ height: `${(item.value / maxValue) * 100}%` }}></div>
                        <span className="truncate">{item.label}</span>
                    </div>
                ))}
            </div>
        </div>
    )
}

export const Overview: React.FC = () => {
    const { state } = useAdminData();

    const stats = useMemo(() => {
        const totalRevenue = state.orders.filter(o => o.status === 'Delivered').reduce((sum, order) => sum + order.total, 0);
        const newUsersLast30Days = state.users.filter(u => new Date(u.joinedDate) > new Date(new Date().setDate(new Date().getDate() - 30))).length;
        const totalProducts = state.products.length;
        const totalPosts = state.posts.length;
        return { totalRevenue, newUsersLast30Days, totalProducts, totalPosts };
    }, [state]);

    const salesByProductData = useMemo(() => {
        const productSales: { [key: string]: number } = {};
        state.orders.filter(o => o.status === 'Delivered').forEach(order => {
            order.items.forEach(item => {
                productSales[item.name] = (productSales[item.name] || 0) + item.quantity;
            });
        });
        return Object.entries(productSales)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 5)
            .map(([label, value]) => ({ label, value }));
    }, [state.orders]);
    
    const userRoleData = useMemo(() => {
        const roles = { student: 0, professional: 0, public: 0 };
        state.users.forEach(user => {
            if (user.role in roles) {
                roles[user.role as keyof typeof roles]++;
            }
        });
        return Object.entries(roles).map(([label, value]) => ({ label, value }));
    }, [state.users]);

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-text-primary-dark">Dashboard Overview</h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total Users" value={state.users.length.toString()} icon={<Users />} color="bg-blue-500/20 text-blue-300" />
                <StatCard title="Total Revenue" value={`₹${stats.totalRevenue.toLocaleString('en-IN')}`} icon={<DollarSign />} color="bg-green-500/20 text-green-300" />
                <StatCard title="Total DentoMedia Posts" value={stats.totalPosts.toString()} icon={<MessageSquare />} color="bg-purple-500/20 text-purple-300" />
                <StatCard title="DentaMart Products" value={stats.totalProducts.toString()} icon={<ShoppingCart />} color="bg-yellow-500/20 text-yellow-300" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Chart title="Top 5 Products by Sales" data={salesByProductData} color="bg-brand-secondary" />
                <Chart title="User Distribution by Role" data={userRoleData} color="bg-brand-primary" />
            </div>
        </div>
    );
};