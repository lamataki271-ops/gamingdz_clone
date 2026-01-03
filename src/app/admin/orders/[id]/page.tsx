'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
    ArrowLeft, User, MapPin, CreditCard, Box, Truck, Save, Printer,
    CheckCircle, Phone, Mail, MessageCircle, Edit2, Clock, Calendar,
    AlertCircle, Map, X
} from 'lucide-react';

interface OrderItem {
    id: string;
    title: string;
    quantity: number;
    price: number;
    image: string;
    product?: {
        image: string;
    };
}

interface Order {
    id: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    customerAddress: string;
    customerCity: string;
    total: number;
    status: string;
    paymentMethod: string;
    paymentStatus: string;
    trackingNumber: string | null;
    notes: string | null;
    createdAt: string;
    shippingType?: string;
    items: OrderItem[];
}

export default function OrderDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [id, setId] = useState<string | null>(null);
    const [isEditingCustomer, setIsEditingCustomer] = useState(false);

    // Form states
    const [formData, setFormData] = useState({
        status: '',
        paymentStatus: '',
        trackingNumber: '',
        notes: '',
        customerName: '',
        customerPhone: '',
        customerAddress: '',
        customerCity: ''
    });

    useEffect(() => {
        params.then(p => setId(p.id));
    }, [params]);

    useEffect(() => {
        if (!id) return;
        fetchOrder();
    }, [id]);

    const fetchOrder = async () => {
        try {
            const res = await fetch(`/api/orders/${id}`);
            if (!res.ok) {
                console.error(`Fetch failed: ${res.status} ${res.statusText}`);
                setOrder(null);
                // Store error details in state if possible, for now just log
                alert(`Error: ${res.status} - ${res.statusText}`);
                return;
            }
            const data = await res.json();
            setOrder(data);

            // Init form
            setFormData({
                status: data.status,
                paymentStatus: data.paymentStatus,
                trackingNumber: data.trackingNumber || '',
                notes: data.notes || '',
                customerName: data.customerName,
                customerPhone: data.customerPhone,
                customerAddress: data.customerAddress,
                customerCity: data.customerCity
            });

        } catch (error) {
            console.error('Failed to fetch order', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (section: 'main' | 'customer' = 'main') => {
        setSaving(true);
        try {
            const res = await fetch(`/api/orders/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (res.ok) {
                const updated = await res.json();
                setOrder(updated);
                if (section === 'customer') setIsEditingCustomer(false);
                alert('Order updated successfully!');
            } else {
                alert('Failed to update order');
            }
        } catch (error) {
            console.error('Update failed', error);
            alert('Error saving changes');
        } finally {
            setSaving(false);
        }
    };

    const steps = ['pending', 'processing', 'shipped', 'completed'];
    const currentStepIndex = steps.indexOf(formData.status) === -1 && formData.status === 'cancelled'
        ? -1
        : steps.indexOf(formData.status);

    if (loading) return <div className="p-12 text-center">Loading order details...</div>;
    if (!order) return <div className="p-12 text-center text-red-500">Order not found (ID: {id})</div>;

    return (
        <div className="max-w-7xl mx-auto space-y-8 pb-12">

            {/* Top Bar: Title & Primary Actions */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <Link href="/admin/orders" className="p-2 bg-white border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 shadow-sm transition-all hover:scale-105">
                        <ArrowLeft size={20} />
                    </Link>
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Order #{order.id.slice(0, 8)}</h1>
                            <span className={`px-3 py-1 rounded-full text-sm font-bold border uppercase tracking-wide ${order.status === 'completed' ? 'bg-green-100 text-green-700 border-green-200' :
                                order.status === 'cancelled' ? 'bg-red-100 text-red-700 border-red-200' :
                                    'bg-blue-100 text-blue-700 border-blue-200'
                                }`}>
                                {order.status}
                            </span>
                        </div>
                        <p className="text-gray-500 flex items-center gap-2 mt-1">
                            <Calendar size={14} />
                            Placed on {new Date(order.createdAt).toLocaleDateString()} at {new Date(order.createdAt).toLocaleTimeString()}
                        </p>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button onClick={() => window.print()} className="btn-secondary flex items-center gap-2 bg-white border border-gray-300 px-4 py-2 rounded-lg font-medium hover:bg-gray-50">
                        <Printer size={16} /> Print
                    </button>
                    <button
                        onClick={() => handleSave('main')}
                        disabled={saving}
                        className="btn-primary flex items-center gap-2 bg-primary text-white px-6 py-2 rounded-lg font-bold shadow-lg shadow-red-500/20 hover:bg-red-700 transition-all hover:-translate-y-0.5"
                    >
                        {saving ? 'Saving...' : <><Save size={18} /> Save Changes</>}
                    </button>
                </div>
            </div>

            {/* Order Timeline */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-purple-500 opacity-10"></div>
                <h3 className="font-bold text-gray-400 uppercase text-xs tracking-wider mb-8">Order Progress</h3>
                <div className="relative flex justify-between">
                    {/* Line */}
                    <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-100 -translate-y-1/2 z-0"></div>
                    <div
                        className="absolute top-1/2 left-0 h-1 bg-green-500 -translate-y-1/2 z-0 transition-all duration-500"
                        style={{ width: `${Math.max(0, (currentStepIndex / (steps.length - 1)) * 100)}%` }}
                    ></div>

                    {steps.map((step, idx) => {
                        const isCompleted = idx <= currentStepIndex;
                        const isCurrent = idx === currentStepIndex;
                        return (
                            <div key={step} className="relative z-10 flex flex-col items-center gap-2">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center border-4 transition-all duration-300 ${isCompleted
                                    ? 'bg-white border-green-500 text-green-500 shadow-lg shadow-green-100'
                                    : 'bg-white border-gray-200 text-gray-300'
                                    }`}>
                                    {isCompleted ? <CheckCircle size={18} fill="currentColor" className="text-white" /> : <div className="w-2.5 h-2.5 rounded-full bg-gray-200" />}
                                </div>
                                <span className={`text-xs font-bold uppercase transition-colors ${isCompleted ? 'text-gray-900' : 'text-gray-400'}`}>
                                    {step}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* LEFT COLUMN: Customer & Items */}
                <div className="lg:col-span-2 space-y-8">

                    {/* Customer Info Card */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                            <h3 className="font-bold text-gray-900 flex items-center gap-2">
                                <User className="text-primary" size={20} /> Customer Information
                            </h3>
                            <button
                                onClick={() => setIsEditingCustomer(!isEditingCustomer)}
                                className="text-sm font-medium text-primary hover:text-red-700 flex items-center gap-1"
                            >
                                {isEditingCustomer ? <><X size={14} /> Cancel</> : <><Edit2 size={14} /> Edit Details</>}
                            </button>
                        </div>

                        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
                            {/* Contact Info */}
                            <div className="space-y-4">
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-gray-400 uppercase">Full Name</label>
                                    {isEditingCustomer ? (
                                        <input
                                            type="text"
                                            value={formData.customerName}
                                            onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                                            className="w-full p-2 border border-gray-300 rounded focus:ring-primary focus:border-primary"
                                        />
                                    ) : (
                                        <p className="font-semibold text-gray-900 text-lg">{order.customerName}</p>
                                    )}
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-gray-400 uppercase">Contact</label>
                                    {isEditingCustomer ? (
                                        <div className="space-y-2">
                                            <input
                                                type="text"
                                                value={formData.customerPhone}
                                                onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                                                placeholder="Phone"
                                                className="w-full p-2 border border-gray-300 rounded focus:ring-primary focus:border-primary"
                                            />
                                        </div>
                                    ) : (
                                        <div className="space-y-2">
                                            <div className="flex items-center gap-2 text-gray-700">
                                                <Phone size={16} className="text-gray-400" />
                                                <span className="font-mono">{order.customerPhone}</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-gray-700">
                                                <Mail size={16} className="text-gray-400" />
                                                <span>
                                                    {order.customerEmail.startsWith('guest_')
                                                        ? <span className="text-gray-400 italic">Guest (No Email provided)</span>
                                                        : order.customerEmail}
                                                </span>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Quick Actions */}
                                {!isEditingCustomer && (
                                    <div className="flex gap-2 pt-2">
                                        <a href={`tel:${order.customerPhone}`} className="flex-1 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center justify-center gap-2 text-sm font-bold text-gray-700 transition-colors">
                                            <Phone size={16} /> Call
                                        </a>
                                        <a href={`https://wa.me/${order.customerPhone?.replace(/\D/g, '')}`} target="_blank" className="flex-1 py-2 bg-green-50 hover:bg-green-100 text-green-700 border border-green-200 rounded-lg flex items-center justify-center gap-2 text-sm font-bold transition-colors">
                                            <MessageCircle size={16} /> WhatsApp
                                        </a>
                                    </div>
                                )}
                            </div>

                            {/* Address Info */}
                            <div className="space-y-4">
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-gray-400 uppercase">Shipping Address</label>
                                    {isEditingCustomer ? (
                                        <div className="space-y-2">
                                            <input
                                                type="text"
                                                value={formData.customerCity}
                                                onChange={(e) => setFormData({ ...formData, customerCity: e.target.value })}
                                                placeholder="Wilaya"
                                                className="w-full p-2 border border-gray-300 rounded focus:ring-primary focus:border-primary"
                                            />
                                            <textarea
                                                value={formData.customerAddress}
                                                onChange={(e) => setFormData({ ...formData, customerAddress: e.target.value })}
                                                placeholder="Full Address"
                                                className="w-full p-2 border border-gray-300 rounded focus:ring-primary focus:border-primary h-24"
                                            />
                                        </div>
                                    ) : (
                                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                                            <div className="flex items-start gap-3">
                                                <MapPin className="text-red-500 mt-1 shrink-0" size={20} />
                                                <div>
                                                    <p className="font-bold text-gray-900 border-b border-gray-200 pb-1 mb-1 border-dashed">
                                                        {order.customerCity}
                                                    </p>
                                                    <p className="text-gray-600 leading-relaxed text-sm">
                                                        {order.customerAddress}
                                                    </p>
                                                    <div className="mt-2 text-xs font-bold text-blue-600 bg-blue-50 inline-block px-2 py-1 rounded">
                                                        ALGERIA
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                                {isEditingCustomer && (
                                    <button
                                        onClick={() => handleSave('customer')}
                                        disabled={saving}
                                        className="w-full py-2 bg-black text-white rounded-lg font-bold hover:bg-gray-800"
                                    >
                                        Save Customer Details
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Order Items */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                        <div className="p-6 border-b border-gray-100 font-bold text-gray-900 flex items-center justify-between">
                            <span>Order Items ({order.items?.length || 0})</span>
                            <span className="text-sm font-normal text-gray-500 bg-gray-100 px-3 py-1 rounded-full">ID: {order.id}</span>
                        </div>
                        <div className="divide-y divide-gray-100">
                            {order.items?.map((item) => (
                                <div key={item.id} className="p-6 flex items-center gap-6 group hover:bg-gray-50 transition-colors">
                                    <div className="w-20 h-20 bg-white rounded-xl overflow-hidden border border-gray-200 shadow-sm shrink-0">
                                        <img src={item.image || item.product?.image || 'https://placehold.co/100'} alt="" className="w-full h-full object-cover" />
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="font-bold text-gray-900 text-lg mb-1">{item.title}</h4>
                                        <div className="flex items-center gap-4 text-sm text-gray-500">
                                            <span className="bg-gray-100 px-2 py-0.5 rounded text-gray-700 font-mono">x{item.quantity}</span>
                                            <span>Unit: {item.price.toLocaleString()} DA</span>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold text-xl text-primary font-mono">{(item.price * item.quantity).toLocaleString()} DA</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="p-6 bg-gray-50 border-t border-gray-200">
                            <div className="flex justify-between items-center">
                                <span className="text-gray-500">Subtotal</span>
                                <span className="font-bold text-gray-900">{order.total.toLocaleString()} DA</span>
                            </div>
                            <div className="flex justify-between items-center mt-2">
                                <span className="text-gray-500">Shipping</span>
                                <span className={`font-bold ${Math.round(order.total - (order.items?.reduce((acc, item) => acc + (item.price * item.quantity), 0) || 0)) > 0 ? 'text-gray-900' : 'text-green-600'}`}>
                                    {Math.round(order.total - (order.items?.reduce((acc, item) => acc + (item.price * item.quantity), 0) || 0)) > 0
                                        ? `${Math.round(order.total - (order.items?.reduce((acc, item) => acc + (item.price * item.quantity), 0) || 0)).toLocaleString()} DA`
                                        : 'Free'}
                                </span>
                            </div>
                            <div className="flex justify-between items-center mt-6 pt-6 border-t border-gray-200/50">
                                <span className="text-xl font-bold text-gray-900">Total Amount</span>
                                <span className="text-3xl font-bold text-primary">{order.total.toLocaleString()} <span className="text-lg text-gray-500 font-normal">DA</span></span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* RIGHT COLUMN: Management */}
                <div className="space-y-8">

                    {/* Status & Payment */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 space-y-6">
                        <h3 className="font-bold text-gray-900 border-b border-gray-100 pb-3">Management</h3>

                        {/* Status */}
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-400 uppercase flex items-center gap-1">
                                <Clock size={12} /> Order Status
                            </label>
                            <select
                                value={formData.status}
                                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent font-bold text-gray-700 bg-gray-50"
                            >
                                {steps.map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
                                <option value="cancelled">Cancelled</option>
                            </select>
                        </div>

                        {/* Payment */}
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-400 uppercase flex items-center gap-1">
                                <CreditCard size={12} /> Payment Status
                            </label>
                            <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl mb-2 flex items-center justify-between">
                                <span className="text-sm font-bold text-blue-800 uppercase">{order.paymentMethod}</span>
                                <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
                            </div>
                            <select
                                value={formData.paymentStatus}
                                onChange={(e) => setFormData({ ...formData, paymentStatus: e.target.value })}
                                className={`w-full p-3 border rounded-xl focus:ring-2 focus:border-transparent font-bold ${formData.paymentStatus === 'paid' ? 'bg-green-50 border-green-200 text-green-700' : 'bg-gray-50 border-gray-300 text-gray-700'
                                    }`}
                            >
                                <option value="pending">Pending</option>
                                <option value="paid">Paid</option>
                                <option value="failed">Failed</option>
                            </select>
                        </div>
                    </div>

                    {/* Tracking & Shipping */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 space-y-4">
                        <h3 className="font-bold text-gray-900 border-b border-gray-100 pb-3 flex items-center gap-2">
                            <Truck size={18} /> Shipping
                        </h3>

                        {/* Tracking Input */}
                        <div>
                            <label className="text-xs font-bold text-gray-400 uppercase mb-2 block">Tracking Number</label>
                            <div className="relative">
                                <Truck className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                <input
                                    type="text"
                                    value={formData.trackingNumber}
                                    onChange={(e) => setFormData({ ...formData, trackingNumber: e.target.value })}
                                    placeholder="e.g. DZ-123456789"
                                    className="w-full pl-10 p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent font-mono text-sm"
                                />
                            </div>
                        </div>

                        {/* Shipping Method Display */}
                        <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                            <label className="text-xs font-bold text-gray-400 uppercase mb-2 block flex items-center gap-1">
                                <Box size={12} /> Delivery Method
                            </label>
                            <div className="flex items-center gap-2">
                                {order.shippingType === 'desk' ? (
                                    <>
                                        <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center text-purple-600">
                                            <MapPin size={16} />
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-900">Stop Desk</p>
                                            <p className="text-xs text-gray-500">Pickup from office</p>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                                            <Truck size={16} />
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-900">Home Delivery</p>
                                            <p className="text-xs text-gray-500">Doorstep delivery</p>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>

                        {/* Mock Map Placeholder */}
                        <div className="h-32 bg-gray-100 rounded-xl border border-gray-200 flex items-center justify-center relative overflow-hidden group cursor-pointer">
                            <Map className="text-gray-300 mb-2" size={32} />
                            <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <span className="text-xs font-bold text-gray-700 bg-white px-2 py-1 rounded shadow">View Map</span>
                            </div>
                        </div>
                    </div>

                    {/* Notes */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 flex-1">
                        <h3 className="font-bold text-gray-900 border-b border-gray-100 pb-3 mb-4">Internal Notes</h3>
                        <textarea
                            value={formData.notes}
                            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                            placeholder="Add notes about this order..."
                            className="w-full h-40 p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent text-sm resize-none bg-yellow-50/50"
                        ></textarea>
                    </div>

                </div>
            </div>
        </div>
    );
}
