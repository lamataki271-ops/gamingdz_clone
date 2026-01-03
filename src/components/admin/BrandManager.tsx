
'use client';

import { useState, useEffect } from 'react';
import { Plus, Trash2, Tag, Search, RefreshCw } from 'lucide-react';

export default function BrandManager() {
    const [brands, setBrands] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [newBrand, setNewBrand] = useState('');
    const [search, setSearch] = useState('');

    useEffect(() => {
        fetchBrands();
    }, []);

    const fetchBrands = async () => {
        try {
            const res = await fetch('/api/brands');
            const data = await res.json();
            setBrands(data);
        } catch (error) {
            console.error('Failed to fetch brands', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddBrand = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newBrand.trim()) return;

        try {
            const res = await fetch('/api/brands', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: newBrand }),
            });

            if (res.ok) {
                setNewBrand('');
                fetchBrands();
            } else {
                alert('Brand already exists or failed to create');
            }
        } catch (error) {
            console.error(error);
        }
    };

    const handleDeleteBrand = async (name: string) => {
        if (!confirm(`Delete brand "${name}"?`)) return;

        try {
            const res = await fetch(`/api/brands?name=${encodeURIComponent(name)}`, {
                method: 'DELETE',
            });

            if (res.ok) {
                fetchBrands();
            } else {
                alert('Failed to delete brand');
            }
        } catch (error) {
            console.error(error);
        }
    };

    const filteredBrands = brands.filter(b => b.toLowerCase().includes(search.toLowerCase()));

    if (loading) return <div>Loading brands...</div>;

    return (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden h-full flex flex-col">
            <div className="p-6 border-b border-gray-200 bg-gray-50 flex items-center gap-3">
                <Tag className="text-primary" size={20} />
                <h2 className="font-bold text-gray-800">Brands</h2>
                <span className="ml-auto bg-gray-200 text-gray-700 text-xs font-bold px-2 py-1 rounded-full">{brands.length}</span>
                <button
                    onClick={async () => {
                        if (confirm('Sync all brands from existing products?')) {
                            setLoading(true);
                            await fetch('/api/brands', { method: 'PUT' });
                            fetchBrands();
                        }
                    }}
                    className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-primary transition-colors"
                    title="Sync with Products"
                >
                    <RefreshCw size={16} />
                </button>
            </div>

            <div className="p-6 flex-1 flex flex-col">
                {/* Add Brand */}
                <form onSubmit={handleAddBrand} className="flex gap-2 mb-6">
                    <input
                        type="text"
                        placeholder="New Brand Name"
                        value={newBrand}
                        onChange={(e) => setNewBrand(e.target.value)}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm"
                    />
                    <button
                        type="submit"
                        disabled={!newBrand.trim()}
                        className="px-4 py-2 bg-primary text-white rounded-lg font-semibold hover:bg-red-700 transition-colors disabled:opacity-50 text-sm flex items-center gap-2"
                    >
                        <Plus size={16} /> Add
                    </button>
                </form>

                {/* Search */}
                <div className="relative mb-4">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input
                        type="text"
                        placeholder="Search brands..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary bg-gray-50"
                    />
                </div>

                {/* Brands List */}
                <div className="flex-1 overflow-y-auto pr-2 space-y-2 max-h-[500px] scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent">
                    {filteredBrands.map((brand) => (
                        <div key={brand} className="flex items-center justify-between p-3 border border-gray-100 rounded-lg hover:border-gray-200 hover:bg-gray-50 transition-all group">
                            <span className="font-medium text-gray-700 text-sm">{brand}</span>
                            <button
                                onClick={() => handleDeleteBrand(brand)}
                                className="text-gray-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-all p-1.5 hover:bg-red-50 rounded-md"
                                title="Delete Brand"
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    ))}
                    {filteredBrands.length === 0 && (
                        <p className="text-center py-8 text-gray-500 text-sm">No brands found.</p>
                    )}
                </div>
            </div>
        </div>
    );
}
