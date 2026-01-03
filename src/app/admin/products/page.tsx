'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Edit, Trash2, Plus, Search, Star } from 'lucide-react';
import { Product } from '@/lib/db';

export default function ProductsPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const LIMIT = 20;

    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [selectAllGlobal, setSelectAllGlobal] = useState(false);

    useEffect(() => {
        fetchProducts();
    }, [page]);

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/products?page=${page}&limit=${LIMIT}`);
            const data = await res.json();
            setProducts(data.products);
            setTotalPages(Math.ceil(data.total / LIMIT));
            // Do NOT reset selection on page change to allow cross-page selection
        } catch (error) {
            console.error('Failed to fetch products', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSelectAll = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            // Fetch ALL IDs from the server to support global selection across all pages
            try {
                const res = await fetch('/api/products?idsOnly=true');
                if (res.ok) {
                    const allIds = await res.json();
                    setSelectedIds(allIds);
                    setSelectAllGlobal(true);
                }
            } catch (error) {
                console.error('Failed to select all', error);
            }
        } else {
            setSelectedIds([]);
            setSelectAllGlobal(false);
        }
    };

    const handleSelectOne = (id: number) => {
        setSelectedIds(prev =>
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
        setSelectAllGlobal(false);
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure you want to delete this product?')) return;
        await deleteProducts([id]);
    };

    const handleBulkDelete = async () => {
        if (!confirm(`Are you sure you want to delete ${selectedIds.length} products?`)) return;
        await deleteProducts(selectedIds);
    };

    const deleteProducts = async (ids: number[]) => {
        try {
            const res = await fetch('/api/products/batch', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ids }),
            });

            if (res.ok) {
                setProducts(products.filter(p => !ids.includes(p.id)));
                setSelectedIds([]);
            } else {
                alert('Failed to delete products');
            }
        } catch (error) {
            console.error('Error deleting products', error);
        }
    };

    const toggleFeatured = async (id: number, currentStatus: boolean | undefined) => {
        // Optimistic update
        setProducts(prev => prev.map(p => p.id === id ? { ...p, isFeatured: !currentStatus } : p));

        try {
            const res = await fetch(`/api/products/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ isFeatured: !currentStatus })
            });

            if (!res.ok) {
                // Revert on failure
                setProducts(prev => prev.map(p => p.id === id ? { ...p, isFeatured: currentStatus } : p));
                alert('Failed to update product status');
            }
        } catch (error) {
            console.error('Failed to toggle featured status', error);
            setProducts(prev => prev.map(p => p.id === id ? { ...p, isFeatured: currentStatus } : p));
        }
    };

    const filteredProducts = products.filter(p =>
        p.title.toLowerCase().includes(search.toLowerCase()) ||
        p.category.toLowerCase().includes(search.toLowerCase())
    );

    if (loading && page === 1) return <div className="p-8 text-center">Loading products...</div>;

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-4">
                    <h1 className="text-2xl font-bold text-gray-800">Products</h1>
                    {selectedIds.length > 0 && (
                        <button
                            onClick={handleBulkDelete}
                            className="bg-red-50 text-red-600 px-3 py-1.5 rounded-lg text-sm font-semibold flex items-center gap-2 hover:bg-red-100 transition-colors animate-fadeIn"
                        >
                            <Trash2 size={16} />
                            Delete ({selectedIds.length})
                        </button>
                    )}
                </div>
                <Link
                    href="/admin/products/new"
                    className="bg-primary text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-red-700 transition-colors"
                >
                    <Plus size={20} />
                    Add Product
                </Link>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-gray-200">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        <input
                            type="text"
                            placeholder="Search in all products..."
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(1); // Reset to page 1 on search
                            }}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 text-gray-500 text-sm uppercase">
                            <tr>
                                <th className="px-6 py-3 w-12">
                                    <input
                                        type="checkbox"
                                        className="rounded border-gray-300 text-primary focus:ring-primary"
                                        checked={products.length > 0 && products.every(p => selectedIds.includes(p.id))}
                                        onChange={handleSelectAll}
                                    />
                                </th>
                                <th className="px-6 py-3">Image</th>
                                <th className="px-6 py-3">Name</th>
                                <th className="px-6 py-3">Category</th>
                                <th className="px-6 py-3">Price</th>
                                <th className="px-6 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {filteredProducts.map((product) => (
                                <tr key={product.id} className={`hover:bg-gray-50 ${selectedIds.includes(product.id) ? 'bg-blue-50/50' : ''}`}>
                                    <td className="px-6 py-4">
                                        <input
                                            type="checkbox"
                                            className="rounded border-gray-300 text-primary focus:ring-primary"
                                            checked={selectedIds.includes(product.id)}
                                            onChange={() => handleSelectOne(product.id)}
                                        />
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
                                            <img src={product.image} alt={product.title} className="w-full h-full object-contain" />
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 font-medium text-gray-900">{product.title}</td>
                                    <td className="px-6 py-4 text-gray-500">
                                        <span className="bg-gray-100 px-2 py-1 rounded text-xs font-bold">
                                            {product.category}
                                        </span>
                                        {product.subcategory && (
                                            <span className="ml-2 text-xs text-gray-400">
                                                {product.subcategory}
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 font-bold text-gray-900">{product.price.toLocaleString()} DA</td>
                                    <td className="px-6 py-4 text-center">
                                        <button
                                            onClick={() => toggleFeatured(product.id, product.isFeatured)}
                                            className={`p-2 rounded-full transition-colors ${product.isFeatured ? 'text-yellow-400 hover:bg-yellow-50' : 'text-gray-300 hover:bg-gray-100'}`}
                                            title="Toggle Featured"
                                        >
                                            <Star size={20} fill={product.isFeatured ? "currentColor" : "none"} />
                                        </button>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <Link
                                                href={`/admin/products/${product.id}`}
                                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                            >
                                                <Edit size={18} />
                                            </Link>
                                            <button
                                                onClick={() => handleDelete(product.id)}
                                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filteredProducts.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                                        No products found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Controls */}
                <div className="p-4 border-t border-gray-200 flex justify-between items-center bg-gray-50">
                    <button
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                        disabled={page === 1}
                        className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 hover:bg-white transition-colors"
                    >
                        Previous
                    </button>
                    <span className="text-gray-600 font-medium">
                        Page {page} of {totalPages}
                    </span>
                    <button
                        onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                        disabled={page === totalPages}
                        className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 hover:bg-white transition-colors"
                    >
                        Next
                    </button>
                </div>
            </div>
        </div>
    );
}
