'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Package, Users, DollarSign, TrendingUp, ShoppingCart, AlertCircle, ArrowUpRight, ArrowDownRight, Activity } from 'lucide-react';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts';

interface DashboardData {
    stats: {
        revenue: number | { value: number; trend: number };
        orders: number | { value: number; trend: number };
        products: number | { value: number; trend: number; label?: string };
        users: number | { value: number; trend: number; label?: string };
    };
    chartData: {
        name: string;
        revenue: number;
        orders: number;
        visits: number;
        conversion: number;
        prevRevenue: number;
        prevOrders: number;
        prevVisits: number;
        prevConversion: number;
    }[];
    recentActivity: {
        id: string;
        user: string;
        amount: number;
        status: string;
        date: string;
    }[];
    lowStock: {
        id: number;
        name: string;
        stock: number;
    }[];
}

export default function AdminDashboard() {
    const [data, setData] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);
    const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

    const [dateRange, setDateRange] = useState('today');
    const [customFrom, setCustomFrom] = useState('');
    const [customTo, setCustomTo] = useState('');
    const [chartMetric, setChartMetric] = useState<'revenue' | 'orders' | 'visits' | 'conversion'>('revenue');
    const [showComparison, setShowComparison] = useState(false);

    useEffect(() => {
        let url = `/api/analytics?range=${dateRange}`;
        if (dateRange === 'custom' && customFrom && customTo) {
            url += `&from=${customFrom}&to=${customTo}`;
        }

        setLoading(true);
        fetch(url)
            .then(res => res.json())
            .then(data => {
                setData(data);
                setLastUpdated(new Date());
            })
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    }, [dateRange, customFrom, customTo]);

    if (loading && !data) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    if (!data || !data.stats) {
        return (
            <div className="flex flex-col items-center justify-center h-96 text-red-500">
                <AlertCircle size={48} className="mb-4" />
                <h3 className="text-xl font-bold">Failed to load dashboard data</h3>
                <p className="text-gray-500">Please check the server logs or try again.</p>
            </div>
        );
    }

    const { stats, chartData, recentActivity, lowStock } = data;

    const statCards = [
        {
            label: 'Total Revenue',
            value: typeof stats.revenue === 'object' ? `${stats.revenue.value.toLocaleString()} DA` : `${stats.revenue?.toLocaleString() || 0} DA`,
            icon: DollarSign,
            color: 'text-emerald-500',
            bg: 'bg-emerald-500/10',
            trend: typeof stats.revenue === 'object' ? `${stats.revenue.trend > 0 ? '+' : ''}${stats.revenue.trend.toFixed(1)}%` : '',
            trendUp: typeof stats.revenue === 'object' ? stats.revenue.trend >= 0 : true
        },
        {
            label: 'Total Orders',
            value: typeof stats.orders === 'object' ? stats.orders.value : stats.orders || 0,
            icon: ShoppingCart,
            color: 'text-blue-500',
            bg: 'bg-blue-500/10',
            trend: typeof stats.orders === 'object' ? `${stats.orders.trend > 0 ? '+' : ''}${stats.orders.trend.toFixed(1)}%` : '',
            trendUp: typeof stats.orders === 'object' ? stats.orders.trend >= 0 : true
        },
        {
            label: typeof stats.users === 'object' && 'label' in stats.users ? stats.users.label : 'Active Users',
            value: typeof stats.users === 'object' ? stats.users.value : stats.users || 0,
            icon: Users,
            color: 'text-violet-500',
            bg: 'bg-violet-500/10',
            trend: typeof stats.users === 'object' ? `${stats.users.trend > 0 ? '+' : ''}${stats.users.trend.toFixed(1)}%` : '',
            trendUp: typeof stats.users === 'object' ? stats.users.trend >= 0 : true
        },
        {
            label: typeof stats.products === 'object' && 'label' in stats.products ? stats.products.label : 'Total Products',
            value: typeof stats.products === 'object' ? stats.products.value : stats.products || 0,
            icon: Package,
            color: 'text-amber-500',
            bg: 'bg-amber-500/10',
            trend: typeof stats.products === 'object' ? `${stats.products.trend > 0 ? '+' : ''}${stats.products.trend.toFixed(1)}%` : '',
            trendUp: typeof stats.products === 'object' ? stats.products.trend >= 0 : true
        },
    ];

    return (
        <div className="space-y-6 pb-10">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
                    <p className="text-gray-500">Welcome back! Here's what's happening today.</p>
                </div>
                <div className="flex items-center gap-4">
                    {/* Date Filters */}
                    <div className="flex items-center gap-2">
                        <select
                            value={dateRange}
                            onChange={(e) => setDateRange(e.target.value)}
                            className="text-sm border-gray-200 rounded-lg focus:ring-primary focus:border-primary px-3 py-2 bg-white"
                        >
                            <optgroup label="Presets">
                                <option value="today">Today</option>
                                <option value="yesterday">Yesterday</option>
                                <option value="7d">Last 7 Days</option>
                                <option value="15d">Last 15 Days</option>
                                <option value="30d">Last 30 Days</option>
                                <option value="90d">Last 90 Days</option>
                            </optgroup>
                            <optgroup label="Monthly">
                                <option value="this_month">This Month</option>
                                <option value="last_month">Last Month</option>
                            </optgroup>
                            <option value="custom">Custom Range</option>
                        </select>

                        {dateRange === 'custom' && (
                            <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-2 py-1">
                                <input
                                    type="date"
                                    value={customFrom}
                                    onChange={(e) => setCustomFrom(e.target.value)}
                                    className="text-sm border-none focus:ring-0 p-1 text-gray-700"
                                    placeholder="Start"
                                />
                                <span className="text-gray-400">→</span>
                                <input
                                    type="date"
                                    value={customTo}
                                    onChange={(e) => setCustomTo(e.target.value)}
                                    className="text-sm border-none focus:ring-0 p-1 text-gray-700"
                                    placeholder="End"
                                />
                            </div>
                        )}
                    </div>

                    <div className="flex items-center gap-2 text-sm text-gray-500 bg-white px-4 py-2 rounded-lg border border-gray-200">
                        <Activity size={16} />
                        Last updated: {lastUpdated ? lastUpdated.toLocaleTimeString() : 'Just now'}
                    </div>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {statCards.map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                        <div key={index} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex items-center justify-between mb-4">
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.bg} ${stat.color}`}>
                                    <Icon size={24} />
                                </div>
                                <div className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full ${stat.trendUp ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                                    {stat.trendUp ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                                    {stat.trend}
                                </div>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 font-medium">{stat.label}</p>
                                <h3 className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</h3>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Charts & Activity Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Main Chart */}
                <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-gray-200 shadow-sm h-full flex flex-col">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                        <h3 className="font-bold text-lg text-gray-800">Analytics Overview</h3>
                        <div className="flex flex-col sm:flex-row gap-4 items-center">
                            <div className="flex items-center gap-2">
                                <label className="text-xs font-medium text-gray-600 flex items-center gap-2 cursor-pointer select-none">
                                    <input
                                        type="checkbox"
                                        checked={showComparison}
                                        onChange={(e) => setShowComparison(e.target.checked)}
                                        className="rounded border-gray-300 text-primary focus:ring-primary h-4 w-4"
                                    />
                                    Compare Previous
                                </label>
                            </div>
                            <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg">
                                {(['revenue', 'orders', 'visits', 'conversion'] as const).map((metric) => (
                                    <button
                                        key={metric}
                                        onClick={() => setChartMetric(metric)}
                                        className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all capitalize ${chartMetric === metric
                                            ? 'bg-white text-primary shadow-sm'
                                            : 'text-gray-500 hover:text-gray-900'
                                            }`}
                                    >
                                        {metric}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                    <div className="flex-1 w-full min-h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData}>
                                <defs>
                                    <linearGradient id="colorMetric" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor={
                                            chartMetric === 'revenue' ? '#ef4444' :
                                                chartMetric === 'orders' ? '#3b82f6' :
                                                    chartMetric === 'visits' ? '#8b5cf6' : '#f59e0b'
                                        } stopOpacity={0.1} />
                                        <stop offset="95%" stopColor={
                                            chartMetric === 'revenue' ? '#ef4444' :
                                                chartMetric === 'orders' ? '#3b82f6' :
                                                    chartMetric === 'visits' ? '#8b5cf6' : '#f59e0b'
                                        } stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} dy={10} />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#6B7280', fontSize: 12 }}
                                    tickFormatter={(value: number) => {
                                        if (chartMetric === 'revenue') return `${value}`;
                                        if (chartMetric === 'conversion') return `${value}%`;
                                        return `${value}`;
                                    }}
                                />
                                <Tooltip
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    cursor={{ stroke: '#9CA3AF', strokeWidth: 1, strokeDasharray: '4 4' }}
                                    formatter={(value: number | undefined, name: string) => {
                                        const val = value || 0;
                                        const isPrev = name.toString().startsWith('prev');
                                        const labelText = isPrev ? `Previous ${chartMetric}` : chartMetric;
                                        const formattedVal = chartMetric === 'revenue' ? `${val.toLocaleString()} DA` :
                                            chartMetric === 'conversion' ? `${val}%` : val;

                                        return [formattedVal, labelText.charAt(0).toUpperCase() + labelText.slice(1)];
                                    }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey={chartMetric}
                                    stroke={
                                        chartMetric === 'revenue' ? '#ef4444' :
                                            chartMetric === 'orders' ? '#3b82f6' :
                                                chartMetric === 'visits' ? '#8b5cf6' : '#f59e0b'
                                    }
                                    strokeWidth={3}
                                    fillOpacity={1}
                                    fill="url(#colorMetric)"
                                />
                                {showComparison && (
                                    <Area
                                        type="monotone"
                                        dataKey={`prev${chartMetric.charAt(0).toUpperCase() + chartMetric.slice(1)}`}
                                        stroke="#9CA3AF"
                                        strokeDasharray="5 5"
                                        strokeWidth={2}
                                        fill="none"
                                        name={`prev${chartMetric.charAt(0).toUpperCase() + chartMetric.slice(1)}`}
                                    />
                                )}
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Status / Activity Column */}
                <div className="space-y-6">
                    {/* Recent Orders */}
                    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="font-bold text-lg text-gray-800">Recent Orders</h3>
                            <a href="/admin/orders" className="text-sm text-primary hover:underline font-medium">View All</a>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="border-b border-gray-100 text-xs uppercase text-gray-400 font-bold tracking-wider">
                                        <th className="pb-3 pl-2">Order ID</th>
                                        <th className="pb-3">Customer</th>
                                        <th className="pb-3">Date</th>
                                        <th className="pb-3 text-right">Total</th>
                                        <th className="pb-3 text-right pr-2">Status</th>
                                        <th className="pb-3"></th>
                                    </tr>
                                </thead>
                                <tbody className="text-sm">
                                    {recentActivity.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="py-6 text-center text-gray-400">
                                                No recent orders found.
                                            </td>
                                        </tr>
                                    ) : recentActivity.map((order) => (
                                        <tr key={order.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition-colors group">
                                            <td className="py-3 pl-2 font-mono text-xs font-medium whitespace-nowrap">
                                                <Link href={`/admin/orders/${order.id}`} className="text-blue-600 hover:text-blue-800 hover:underline">
                                                    #{order.id.substring(0, 8)}...
                                                </Link>
                                            </td>
                                            <td className="py-3">
                                                <div className="font-medium text-gray-900 truncate max-w-[140px]" title={order.user}>
                                                    {order.user.includes('guest') ? 'Guest User' : order.user}
                                                </div>
                                            </td>
                                            <td className="py-3 text-gray-500 whitespace-nowrap">
                                                {new Date(order.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                            </td>
                                            <td className="py-3 text-right font-bold text-gray-900 whitespace-nowrap">
                                                {order.amount.toLocaleString()} DA
                                            </td>
                                            <td className="py-3 text-right pr-2">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize
                                                    ${order.status === 'completed' ? 'bg-emerald-100 text-emerald-800' :
                                                        order.status === 'processing' ? 'bg-blue-100 text-blue-800' :
                                                            order.status === 'pending' ? 'bg-amber-100 text-amber-800' :
                                                                'bg-gray-100 text-gray-800'
                                                    }`}>
                                                    {order.status}
                                                </span>
                                            </td>
                                            <td className="py-3 text-right pr-2">
                                                <Link href={`/admin/orders/${order.id}`} className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-gray-50 text-gray-400 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                                                    <ArrowUpRight size={16} />
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Low Stock Alerts */}
                    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-bold text-lg text-gray-800">Low Stock Alert</h3>
                            <AlertCircle size={18} className="text-orange-500" />
                        </div>
                        <div className="space-y-3">
                            {lowStock.map((product) => (
                                <div key={product.id} className="flex items-center justify-between text-sm">
                                    <span className="text-gray-600 truncate max-w-[180px]" title={product.name}>{product.name}</span>
                                    <div className="flex items-center gap-2">
                                        <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-orange-500 rounded-full"
                                                style={{ width: `${(product.stock / 10) * 100}%` }}
                                            ></div>
                                        </div>
                                        <span className="font-mono font-bold text-orange-600">{product.stock}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
