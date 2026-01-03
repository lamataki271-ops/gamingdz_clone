'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import {
    User, Search, Filter, Shield, UserCheck, Trash2,
    MoreHorizontal, Edit, CheckCircle, XCircle, Key, Copy, Eye, EyeOff,
    Clock, ShoppingBag, DollarSign, ArrowUp, ArrowDown, ArrowUpDown
} from 'lucide-react';

interface UserData {
    id: string;
    name: string;
    email: string;
    role: 'admin' | 'client';
    createdAt: string;
    _count: { orders: number };
}

interface UserStats {
    total: number;
    admins: number;
    clients: number;
    today: number;
}

export default function UsersPage() {
    const [users, setUsers] = useState<UserData[]>([]);
    const [stats, setStats] = useState<UserStats>({ total: 0, admins: 0, clients: 0, today: 0 });
    const [loading, setLoading] = useState(true);

    // Filters & Pagination
    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState('all');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [selectedUsers, setSelectedUsers] = useState<string[]>([]);

    // Sorting
    const [sortBy, setSortBy] = useState('role');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

    // Edit Modal
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [editForm, setEditForm] = useState({ id: '', name: '', email: '', role: 'client', password: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [activeTab, setActiveTab] = useState<'profile' | 'history'>('profile');

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            fetchUsers();
        }, 500);
        return () => clearTimeout(timeoutId);
    }, [search, roleFilter, page, sortBy, sortOrder]);

    const fetchUsers = async () => {
        setLoading(true);
        setSelectedUsers([]);
        try {
            const params = new URLSearchParams({
                page: page.toString(),
                limit: '10',
                search,
                role: roleFilter,
                sort: sortBy,
                order: sortOrder
            });
            const res = await fetch(`/api/users?${params}`);
            const data = await res.json();

            if (res.ok) {
                setUsers(data.users);
                setStats(data.stats);
                setTotalPages(data.pagination.pages);
            }
        } catch (error) {
            console.error('Failed to fetch users', error);
        } finally {
            setLoading(false);
        }
    };

    const handleBulkDelete = async () => {
        if (!confirm(`Delete ${selectedUsers.length} users? This will also remove their order history.`)) return;

        try {
            const res = await fetch('/api/users', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ids: selectedUsers })
            });

            if (res.ok) {
                fetchUsers();
                setSelectedUsers([]);
            } else {
                alert('Failed to delete users');
            }
        } catch (error) {
            console.error('Delete failed', error);
        }
    };

    const handleEditClick = (user: UserData) => {
        setEditForm({
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role as 'admin' | 'client',
            password: ''
        });
        setIsEditOpen(true);
        setShowPassword(false);
        setActiveTab('profile'); // Reset to profile on open
    };

    const generatePassword = () => {
        const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
        let newPassword = "";
        for (let i = 0; i < 12; i++) {
            newPassword += charset.charAt(Math.floor(Math.random() * charset.length));
        }
        setEditForm(prev => ({ ...prev, password: newPassword }));
        setShowPassword(true);
    };

    const copyPasswordToClipboard = () => {
        if (!editForm.password) return;
        navigator.clipboard.writeText(editForm.password);
        // Could show a toast here
    };

    const handleUpdateUser = async () => {
        try {
            const res = await fetch('/api/users', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(editForm)
            });

            if (res.ok) {
                setIsEditOpen(false);
                fetchUsers();
            } else {
                const data = await res.json();
                alert(data.message || 'Failed to update user');
            }
        } catch (error) {
            console.error('Update failed', error);
        }
    };

    const toggleSelectAll = () => {
        if (selectedUsers.length === users.length) {
            setSelectedUsers([]);
        } else {
            setSelectedUsers(users.map(u => u.id));
        }
    };

    const toggleSelect = (id: string) => {
        if (selectedUsers.includes(id)) {
            setSelectedUsers(selectedUsers.filter(uid => uid !== id));
        } else {
            setSelectedUsers([...selectedUsers, id]);
        }
    };

    const toggleSort = (field: string) => {
        if (sortBy === field) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        } else {
            setSortBy(field);
            setSortOrder('asc'); // Default to asc for new field
        }
    };

    const SortIcon = ({ field }: { field: string }) => {
        if (sortBy !== field) return <ArrowUpDown size={14} className="text-gray-400 opacity-50" />;
        return sortOrder === 'asc' ? <ArrowUp size={14} className="text-primary" /> : <ArrowDown size={14} className="text-primary" />;
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
                    <p className="text-gray-500">Manage customer accounts and access levels.</p>
                </div>
                {selectedUsers.length > 0 && (
                    <button
                        onClick={handleBulkDelete}
                        className="bg-red-50 text-red-600 px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-100 flex items-center gap-2"
                    >
                        <Trash2 size={16} /> Delete ({selectedUsers.length})
                    </button>
                )}
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                    { label: 'Total Users', value: stats.total, icon: User, color: 'text-blue-600', bg: 'bg-blue-50' },
                    { label: 'Clients', value: stats.clients, icon: UserCheck, color: 'text-green-600', bg: 'bg-green-50' },
                    { label: 'Admins', value: stats.admins, icon: Shield, color: 'text-purple-600', bg: 'bg-purple-50' },
                    { label: 'New Today', value: stats.today, icon: CheckCircle, color: 'text-orange-600', bg: 'bg-orange-50' },
                ].map((stat, i) => (
                    <div key={i} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
                        <div className={`p-3 rounded-lg ${stat.bg} ${stat.color}`}>
                            <stat.icon size={24} />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">{stat.label}</p>
                            <h3 className="text-2xl font-bold text-gray-900">{stat.value}</h3>
                        </div>
                    </div>
                ))}
            </div>

            {/* Controls */}
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center">
                <div className="relative w-full md:w-96 group">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />

                    {/* Hidden input to trick browser autofill - Controlled to prevent React errors */}
                    <input
                        type="password"
                        className="opacity-0 absolute h-0 w-0 -z-10"
                        autoComplete="new-password"
                        value=""
                        readOnly
                    />

                    <input
                        type="text"
                        name="search_query_users_final"
                        autoComplete="off"
                        data-lpignore="true"
                        readOnly={true}
                        onFocus={(e) => e.target.removeAttribute('readonly')}
                        placeholder="Search users..."
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <div className="flex gap-2">
                    {['all', 'admin', 'client'].map((role) => (
                        <button
                            key={role}
                            onClick={() => setRoleFilter(role)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize ${roleFilter === role ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                        >
                            {role}
                        </button>
                    ))}
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500 font-semibold">
                            <tr>
                                <th className="px-6 py-4 w-10">
                                    <input
                                        type="checkbox"
                                        className="rounded border-gray-300 text-primary focus:ring-primary"
                                        checked={users.length > 0 && selectedUsers.length === users.length}
                                        onChange={toggleSelectAll}
                                    />
                                </th>
                                <th className="px-6 py-4">User</th>
                                <th className="px-6 py-4 cursor-pointer hover:bg-gray-100 transition-colors" onClick={() => toggleSort('role')}>
                                    <div className="flex items-center gap-1">
                                        Role <SortIcon field="role" />
                                    </div>
                                </th>
                                <th className="px-6 py-4 cursor-pointer hover:bg-gray-100 transition-colors" onClick={() => toggleSort('orders')}>
                                    <div className="flex items-center gap-1">
                                        Orders <SortIcon field="orders" />
                                    </div>
                                </th>
                                <th className="px-6 py-4 cursor-pointer hover:bg-gray-100 transition-colors" onClick={() => toggleSort('date')}>
                                    <div className="flex items-center gap-1">
                                        Joined <SortIcon field="date" />
                                    </div>
                                </th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr><td colSpan={6} className="p-12 text-center text-gray-500">Loading...</td></tr>
                            ) : users.length === 0 ? (
                                <tr><td colSpan={6} className="p-12 text-center text-gray-500">No users found.</td></tr>
                            ) : users.map(user => (
                                <tr key={user.id} className={`hover:bg-gray-50 group ${selectedUsers.includes(user.id) ? 'bg-blue-50/50' : ''}`}>
                                    <td className="px-6 py-4">
                                        <input
                                            type="checkbox"
                                            className="rounded border-gray-300 text-primary focus:ring-primary"
                                            checked={selectedUsers.includes(user.id)}
                                            onChange={() => toggleSelect(user.id)}
                                        />
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-500 text-xs">
                                                {user.name.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <div className="font-medium text-gray-900">{user.name}</div>
                                                <div className="text-xs text-gray-500">{user.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${user.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-green-100 text-green-800'
                                            }`}>
                                            {user.role}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-600">
                                        {user._count.orders} orders
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-500" suppressHydrationWarning>
                                        {new Date(user.createdAt).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button
                                            onClick={() => handleEditClick(user)}
                                            className="p-2 text-gray-400 hover:text-primary transition-colors"
                                        >
                                            <Edit size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="p-4 border-t border-gray-200 flex justify-between items-center bg-gray-50">
                    <span className="text-sm text-gray-500">Page {page} of {totalPages}</span>
                    <div className="flex gap-2">
                        <button
                            disabled={page <= 1}
                            onClick={() => setPage(p => p - 1)}
                            className="px-3 py-1 border border-gray-300 rounded bg-white text-sm disabled:opacity-50 hover:bg-gray-50"
                        >
                            Previous
                        </button>
                        <button
                            disabled={page >= totalPages}
                            onClick={() => setPage(p => p + 1)}
                            className="px-3 py-1 border border-gray-300 rounded bg-white text-sm disabled:opacity-50 hover:bg-gray-50"
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>

            {/* Edit Modal */}
            {isEditOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-bold">Edit User Details</h3>
                            <button onClick={() => setIsEditOpen(false)} className="text-gray-400 hover:text-gray-600">
                                <XCircle size={24} />
                            </button>
                        </div>

                        {/* Tabs */}
                        <div className="flex border-b border-gray-200 mb-6">
                            <button
                                onClick={() => setActiveTab('profile')}
                                className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'profile'
                                    ? 'border-purple-600 text-purple-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700'
                                    }`}
                            >
                                Profile
                            </button>
                            <button
                                onClick={() => setActiveTab('history')}
                                className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'history'
                                    ? 'border-purple-600 text-purple-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700'
                                    }`}
                            >
                                History
                            </button>
                        </div>

                        {activeTab === 'profile' ? (
                            <>
                                <div className="space-y-4 mb-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                                        <input
                                            type="text"
                                            value={editForm.name}
                                            onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                                        <input
                                            type="email"
                                            value={editForm.email}
                                            onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
                                        />
                                    </div>

                                    {/* Password Section */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Set New Password
                                            <span className="text-xs text-gray-400 ml-2 font-normal">(Leave empty to keep current)</span>
                                        </label>
                                        <div className="flex gap-2">
                                            <div className="relative flex-1">
                                                <input
                                                    type={showPassword ? "text" : "password"}
                                                    value={editForm.password}
                                                    onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
                                                    placeholder="••••••••"
                                                    className="w-full pl-4 pr-10 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPassword(!showPassword)}
                                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                                >
                                                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                                </button>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={generatePassword}
                                                title="Generate Secure Password"
                                                className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-600"
                                            >
                                                <Key size={20} />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={copyPasswordToClipboard}
                                                title="Copy to Clipboard"
                                                className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-600"
                                            >
                                                <Copy size={20} />
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div className="mb-8">
                                    <p className="block text-sm font-medium text-gray-700 mb-2">Role</p>
                                    <div className="grid grid-cols-2 gap-4">
                                        <button
                                            onClick={() => setEditForm({ ...editForm, role: 'client' })}
                                            className={`p-4 rounded-lg border-2 flex flex-col items-center gap-2 transition-all ${editForm.role === 'client'
                                                ? 'border-green-500 bg-green-50 text-green-700'
                                                : 'border-gray-200 hover:border-green-200'
                                                }`}
                                        >
                                            <UserCheck size={24} />
                                            <span className="font-bold text-sm">Client</span>
                                        </button>
                                        <button
                                            onClick={() => setEditForm({ ...editForm, role: 'admin' })}
                                            className={`p-4 rounded-lg border-2 flex flex-col items-center gap-2 transition-all ${editForm.role === 'admin'
                                                ? 'border-purple-500 bg-purple-50 text-purple-700'
                                                : 'border-gray-200 hover:border-purple-200'
                                                }`}
                                        >
                                            <Shield size={24} />
                                            <span className="font-bold text-sm">Admin</span>
                                        </button>
                                    </div>
                                </div>

                                <div className="flex justify-end gap-3">
                                    <button
                                        onClick={() => setIsEditOpen(false)}
                                        className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleUpdateUser}
                                        className="px-4 py-2 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700"
                                    >
                                        Save Changes
                                    </button>
                                </div>
                            </>
                        ) : (
                            <UserHistory userId={editForm.id} />
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

// Sub-component for User History
function UserHistory({ userId }: { userId: string }) {
    const [orders, setOrders] = useState<any[]>([]);
    const [stats, setStats] = useState({ totalOrders: 0, totalSpent: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const res = await fetch(`/api/users/${userId}`);
                const data = await res.json();
                if (res.ok) {
                    setOrders(data.user.orders);
                    setStats(data.user.stats);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchHistory();
    }, [userId]);

    if (loading) return <div className="p-8 text-center text-gray-500">Loading history...</div>;

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
                <div className="bg-blue-50 p-4 rounded-xl">
                    <div className="flex items-center gap-2 text-blue-600 mb-1">
                        <ShoppingBag size={18} />
                        <span className="text-sm font-medium">Total Orders</span>
                    </div>
                    <p className="text-2xl font-bold text-gray-900">{stats.totalOrders}</p>
                </div>
                <div className="bg-green-50 p-4 rounded-xl">
                    <div className="flex items-center gap-2 text-green-600 mb-1">
                        <DollarSign size={18} />
                        <span className="text-sm font-medium">Total Spent</span>
                    </div>
                    <p className="text-2xl font-bold text-gray-900">{stats.totalSpent.toLocaleString()} DA</p>
                </div>
            </div>

            <div className="border border-gray-100 rounded-xl overflow-hidden">
                <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 text-gray-500 font-medium">
                        <tr>
                            <th className="px-4 py-3">Order ID</th>
                            <th className="px-4 py-3">Date</th>
                            <th className="px-4 py-3">Total</th>
                            <th className="px-4 py-3 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {orders.length === 0 ? (
                            <tr><td colSpan={4} className="p-6 text-center text-gray-500">No orders found.</td></tr>
                        ) : orders.map(order => (
                            <tr key={order.id} className="hover:bg-gray-50">
                                <td className="px-4 py-3 font-mono text-xs text-gray-600">#{order.id.slice(0, 8)}</td>
                                <td className="px-4 py-3 text-gray-500" suppressHydrationWarning>
                                    {new Date(order.createdAt).toLocaleDateString()}
                                </td>
                                <td className="px-4 py-3 font-medium">{order.total.toLocaleString()} DA</td>
                                <td className="px-4 py-3 text-right">
                                    <Link href={`/admin/orders/${order.id}`} className="text-purple-600 hover:text-purple-700 text-xs font-medium">
                                        View
                                    </Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
