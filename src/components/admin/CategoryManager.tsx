
'use client';

import { useState, useEffect } from 'react';
import { Plus, Trash2, ChevronRight, ChevronDown, Folder, Layers, X } from 'lucide-react';

interface Subcategory {
    name: string;
}

interface Category {
    name: string;
    subcategories: string[];
}

export default function CategoryManager() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [newCategory, setNewCategory] = useState('');
    const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
    const [newSubcategory, setNewSubcategory] = useState('');
    const [addingSubTo, setAddingSubTo] = useState<string | null>(null);

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const res = await fetch('/api/categories');
            const data = await res.json();
            setCategories(data);
        } catch (error) {
            console.error('Failed to fetch categories', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddCategory = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newCategory.trim()) return;

        try {
            const res = await fetch('/api/categories', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: newCategory }),
            });

            if (res.ok) {
                setNewCategory('');
                fetchCategories();
            } else {
                alert('Failed to add category');
            }
        } catch (error) {
            console.error(error);
        }
    };

    const handleDeleteCategory = async (name: string) => {
        if (!confirm(`Delete category "${name}"? This will delete all its subcategories.`)) return;

        try {
            const res = await fetch(`/api/categories?name=${encodeURIComponent(name)}`, {
                method: 'DELETE',
            });

            if (res.ok) {
                fetchCategories();
            } else {
                alert('Failed to delete category');
            }
        } catch (error) {
            console.error(error);
        }
    };

    const handleAddSubcategory = async (categoryName: string) => {
        if (!newSubcategory.trim()) return;

        try {
            const res = await fetch('/api/subcategories', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: newSubcategory, categoryName }),
            });

            if (res.ok) {
                setNewSubcategory('');
                setAddingSubTo(null);
                fetchCategories();
            } else {
                alert('Failed to add subcategory');
            }
        } catch (error) {
            console.error(error);
        }
    };

    const handleDeleteSubcategory = async (name: string) => {
        if (!confirm(`Delete subcategory "${name}"?`)) return;

        try {
            const res = await fetch(`/api/subcategories?name=${encodeURIComponent(name)}`, {
                method: 'DELETE',
            });

            if (res.ok) {
                fetchCategories();
            } else {
                alert('Failed to delete subcategory');
            }
        } catch (error) {
            console.error(error);
        }
    };

    if (loading) return <div>Loading categories...</div>;

    return (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-200 bg-gray-50 flex items-center gap-3">
                <Folder className="text-primary" size={20} />
                <h2 className="font-bold text-gray-800">Categories & Subcategories</h2>
            </div>

            <div className="p-6">
                {/* Add Category */}
                <form onSubmit={handleAddCategory} className="flex gap-2 mb-6">
                    <input
                        type="text"
                        placeholder="New Category Name"
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value)}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm"
                    />
                    <button
                        type="submit"
                        disabled={!newCategory.trim()}
                        className="px-4 py-2 bg-primary text-white rounded-lg font-semibold hover:bg-red-700 transition-colors disabled:opacity-50 text-sm flex items-center gap-2"
                    >
                        <Plus size={16} /> Add Category
                    </button>
                </form>

                {/* Categories List */}
                <div className="space-y-3">
                    {categories.map((cat) => (
                        <div key={cat.name} className="border border-gray-200 rounded-lg overflow-hidden">
                            <div className="flex items-center justify-between p-3 bg-gray-50">
                                <button
                                    onClick={() => setExpandedCategory(expandedCategory === cat.name ? null : cat.name)}
                                    className="flex items-center gap-2 font-medium text-gray-800 hover:text-primary transition-colors"
                                >
                                    {expandedCategory === cat.name ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                                    {cat.name}
                                </button>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => setAddingSubTo(cat.name)}
                                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                                        title="Add Subcategory"
                                    >
                                        <Plus size={16} />
                                    </button>
                                    <button
                                        onClick={() => handleDeleteCategory(cat.name)}
                                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-md transition-colors"
                                        title="Delete Category"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>

                            {expandedCategory === cat.name && (
                                <div className="p-3 bg-white border-t border-gray-200 space-y-2">
                                    {addingSubTo === cat.name && (
                                        <div className="flex gap-2 mb-3 items-center">
                                            <Layers size={14} className="text-gray-400" />
                                            <input
                                                type="text"
                                                placeholder="Subcategory Name"
                                                autoFocus
                                                value={newSubcategory}
                                                onChange={(e) => setNewSubcategory(e.target.value)}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') handleAddSubcategory(cat.name);
                                                    if (e.key === 'Escape') {
                                                        setAddingSubTo(null);
                                                        setNewSubcategory('');
                                                    }
                                                }}
                                                className="flex-1 px-3 py-1.5 border border-gray-300 rounded text-sm focus:outline-none focus:border-primary"
                                            />
                                            <button
                                                onClick={() => handleAddSubcategory(cat.name)}
                                                className="px-3 py-1.5 bg-blue-600 text-white rounded text-xs font-semibold hover:bg-blue-700"
                                            >
                                                Add
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setAddingSubTo(null);
                                                    setNewSubcategory('');
                                                }}
                                                className="p-1.5 text-gray-500 hover:text-gray-700"
                                            >
                                                <X size={16} />
                                            </button>
                                        </div>
                                    )}

                                    {cat.subcategories.length === 0 ? (
                                        <p className="text-sm text-gray-400 italic pl-6">No subcategories</p>
                                    ) : (
                                        <div className="space-y-1">
                                            {cat.subcategories.map(sub => (
                                                <div key={sub} className="flex items-center justify-between pl-6 py-1 pr-2 group hover:bg-gray-50 rounded">
                                                    <span className="text-sm text-gray-600">{sub}</span>
                                                    <button
                                                        onClick={() => handleDeleteSubcategory(sub)}
                                                        className="text-red-400 opacity-0 group-hover:opacity-100 hover:text-red-600 transition-all p-1"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}
                    {categories.length === 0 && (
                        <p className="text-center py-8 text-gray-500">No categories found. Create one above.</p>
                    )}
                </div>
            </div>
        </div>
    );
}
