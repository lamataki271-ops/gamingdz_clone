'use client';

import { useState, useEffect } from 'react';
import { Search, Save, AlertCircle, CheckCircle, Package } from 'lucide-react';

interface Product {
    id: string;
    title: string;
    image: string;
    stock: number;
    price: number;
    category: string;
    status: string;
}

export default function InventoryPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [saving, setSaving] = useState<string | null>(null);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    useEffect(() => {
        // Debounce search
        const timeoutId = setTimeout(() => {
            fetchInventory(1);
        }, 500);
        return () => clearTimeout(timeoutId);
    }, [searchTerm]);

    // Initial load handled by the search effect

    const fetchInventory = async (pageToFetch = 1) => {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                page: pageToFetch.toString(),
                limit: '20',
                search: searchTerm
            });
            const res = await fetch(`/api/inventory?${params}`);
            const data = await res.json();

            // Handle both old array format (fallback) and new object format
            if (Array.isArray(data)) {
                setProducts(data);
                setTotalPages(1);
            } else {
                setProducts(data.products || []);
                setTotalPages(data.pagination?.pages || 1);
                setPage(data.pagination?.page || 1);
            }
        } catch (error) {
            console.error('Failed to fetch inventory', error);
        } finally {
            setLoading(false);
        }
    };

    const handleStockUpdate = async (id: string, newStock: number) => {
        setSaving(id);
        try {
            const res = await fetch('/api/inventory', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id, stock: newStock }),
            });

            if (res.ok) {
                const updated = await res.json();
                setProducts(prev => prev.map(p =>
                    p.id === id ? { ...p, stock: updated.stock, status: updated.status } : p
                ));
            }
        } catch (error) {
            console.error('Failed to update stock', error);
        } finally {
            setSaving(null);
        }
    };

    const handlePageChange = (newPage: number) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setPage(newPage);
            fetchInventory(newPage);
        }
    }

    return (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col h-full">
            <div className="p-6 border-b border-gray-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <Package className="text-primary" /> Inventory Management
                    </h1>
                    <p className="text-gray-500">Manage stock levels (20 items per page).</p>
                </div>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input
                        type="text"
                        placeholder="Search products..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary w-full md:w-64"
                    />
                </div>
            </div>

            <div className="overflow-x-auto flex-1">
                {loading ? (
                    <div className="p-12 text-center text-gray-500">Loading products...</div>
                ) : (
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-4 font-semibold text-gray-700">Product</th>
                                <th className="px-6 py-4 font-semibold text-gray-700">Category</th>
                                <th className="px-6 py-4 font-semibold text-gray-700">Price</th>
                                <th className="px-6 py-4 font-semibold text-gray-700">Stock Level</th>
                                <th className="px-6 py-4 font-semibold text-gray-700">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {products.map((product) => (
                                <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-lg bg-gray-100 overflow-hidden border border-gray-200 flex-shrink-0">
                                                <img src={product.image} alt="" className="w-full h-full object-cover" />
                                            </div>
                                            <span className="font-medium text-gray-900 truncate max-w-[200px]" title={product.title}>
                                                {product.title}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-gray-600">{product.category}</td>
                                    <td className="px-6 py-4 font-mono">{product.price.toLocaleString()} DA</td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => handleStockUpdate(product.id, Math.max(0, product.stock - 1))}
                                                className="w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded text-gray-600 font-bold"
                                            >
                                                -
                                            </button>
                                            <input
                                                type="number"
                                                value={product.stock}
                                                onChange={(e) => handleStockUpdate(product.id, parseInt(e.target.value) || 0)}
                                                className="w-16 text-center border border-gray-300 rounded py-1 focus:outline-none focus:border-primary font-mono"
                                            />
                                            <button
                                                onClick={() => handleStockUpdate(product.id, product.stock + 1)}
                                                className="w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded text-gray-600 font-bold"
                                            >
                                                +
                                            </button>
                                            {saving === product.id && <span className="text-xs text-gray-400 animate-pulse">Saving...</span>}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${product.stock === 0 ? 'bg-red-50 text-red-600 border-red-100' :
                                                product.stock < 5 ? 'bg-orange-50 text-orange-600 border-orange-100' :
                                                    'bg-green-50 text-green-600 border-green-100'
                                            }`}>
                                            {product.stock === 0 ? <AlertCircle size={12} /> :
                                                product.stock < 5 ? <AlertCircle size={12} /> :
                                                    <CheckCircle size={12} />}
                                            {product.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}

                {!loading && products.length === 0 && (
                    <div className="p-8 text-center text-gray-500">
                        No products found match your search.
                    </div>
                )}
            </div>

            {/* Pagination Controls */}
            <div className="p-4 border-t border-gray-200 bg-gray-50 flex items-center justify-between">
                <span className="text-sm text-gray-600">
                    Page <span className="font-bold text-gray-900">{page}</span> of <span className="font-bold text-gray-900">{totalPages}</span>
                </span>
                <div className="flex gap-2">
                    <button
                        onClick={() => handlePageChange(page - 1)}
                        disabled={page <= 1}
                        className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Previous
                    </button>
                    <button
                        onClick={() => handlePageChange(page + 1)}
                        disabled={page >= totalPages}
                        className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Next
                    </button>
                </div>
            </div>
        </div>
    );
}
