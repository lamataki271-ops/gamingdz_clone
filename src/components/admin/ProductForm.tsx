'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Save, ArrowLeft, DollarSign, Box, Layers, Image as ImageIcon } from 'lucide-react';

import { Product } from '@/lib/db';
import ImagePicker from './ImagePicker';

interface ProductFormProps {
    initialData?: Product;
    isEdit?: boolean;
}

export default function ProductForm({ initialData, isEdit = false }: ProductFormProps) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [categories, setCategories] = useState<{ name: string, subcategories: string[] }[]>([]);
    const [brands, setBrands] = useState<string[]>([]);
    const [showBrandSuggestions, setShowBrandSuggestions] = useState(false);

    useEffect(() => {
        // Fetch Categories
        fetch('/api/categories')
            .then(res => res.json())
            .then(data => {
                setCategories(data);
                if (!isEdit && data.length > 0) {
                    setFormData(prev => ({
                        ...prev,
                        category: data[0].name,
                        subcategory: data[0].subcategories[0] || ''
                    }));
                }
            })
            .catch(err => console.error('Failed to load categories', err));

        // Fetch Brands
        fetch('/api/brands')
            .then(res => res.json())
            .then(data => setBrands(data))
            .catch(err => console.error('Failed to load brands', err));
    }, [isEdit]);

    const [formData, setFormData] = useState<Partial<Product>>(initialData || {
        title: '',
        price: 0,
        category: '',
        subcategory: '',
        brand: '',
        image: '',
        images: [],
        description: '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const url = isEdit ? `/api/products/${initialData?.id}` : '/api/products';
            const method = isEdit ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...formData,
                    price: Number(formData.price),
                    oldPrice: formData.oldPrice ? Number(formData.oldPrice) : undefined,
                }),
            });

            if (res.ok) {
                router.push('/admin/products');
                router.refresh();
            } else {
                const data = await res.json();
                alert(data.error || data.message || 'Failed to save product');
            }
        } catch (error) {
            console.error('Error saving product', error);
        } finally {
            setLoading(false);
        }
    };

    const currentCategory = categories.find(c => c.name === formData.category);

    return (
        <form onSubmit={handleSubmit} className="max-w-6xl mx-auto pb-20">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                <div>
                    <button
                        type="button"
                        onClick={() => router.back()}
                        className="text-gray-500 hover:text-gray-700 flex items-center gap-2 mb-2 transition-colors"
                    >
                        <ArrowLeft size={16} /> Back to Products
                    </button>
                    <h1 className="text-3xl font-bold text-gray-900">{isEdit ? 'Edit Product' : 'Add New Product'}</h1>
                    <p className="text-gray-500">Field marked with * are required</p>
                </div>
                <div className="flex gap-3 w-full sm:w-auto">
                    <button
                        type="button"
                        onClick={() => router.back()}
                        className="flex-1 sm:flex-none px-6 py-2.5 border border-gray-300 rounded-lg text-gray-700 font-semibold hover:bg-gray-50 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={loading}
                        className="flex-1 sm:flex-none px-6 py-2.5 bg-primary text-white rounded-lg font-semibold hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                        <Save size={18} />
                        {loading ? 'Saving...' : 'Save Product'}
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Column */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Basic Info */}
                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
                        <div className="p-6 border-b border-gray-200 bg-gray-50 flex items-center gap-3 rounded-t-xl">
                            <Box className="text-primary" size={20} />
                            <h2 className="font-bold text-gray-800">Basic Information</h2>
                        </div>
                        <div className="p-6 space-y-6">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Product Title *</label>
                                <input
                                    type="text"
                                    name="title"
                                    required
                                    placeholder="e.g. ASUS ROG Strix GeForce RTX 4090"
                                    value={formData.title}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                                />
                            </div>

                            {/* Description Field */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                                <textarea
                                    name="description"
                                    rows={4}
                                    placeholder="Enter product description..."
                                    value={formData.description || ''}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Brand Name *</label>
                                <div className="relative">
                                    <input
                                        type="text"
                                        name="brand"
                                        required
                                        placeholder="e.g. ASUS"
                                        value={formData.brand}
                                        onChange={(e) => {
                                            handleChange(e);
                                            setShowBrandSuggestions(true);
                                        }}
                                        onFocus={() => setShowBrandSuggestions(true)}
                                        onBlur={() => setTimeout(() => setShowBrandSuggestions(false), 200)}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                                    />
                                    {showBrandSuggestions && (
                                        <div className="absolute z-10 w-full bg-white mt-1 border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                                            {brands
                                                .filter(b => b.toLowerCase().includes(formData.brand?.toLowerCase() || ''))
                                                .map(brand => (
                                                    <button
                                                        key={brand}
                                                        type="button"
                                                        className="w-full text-left px-4 py-2 hover:bg-gray-50 text-sm text-gray-700"
                                                        onClick={() => {
                                                            setFormData(prev => ({ ...prev, brand }));
                                                            setShowBrandSuggestions(false);
                                                        }}
                                                    >
                                                        {brand}
                                                    </button>
                                                ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Pricing */}
                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
                        <div className="p-6 border-b border-gray-200 bg-gray-50 flex items-center gap-3 rounded-t-xl">
                            <DollarSign className="text-primary" size={20} />
                            <h2 className="font-bold text-gray-800">Pricing & Inventory</h2>
                        </div>
                        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Base Price (DA) *</label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-semibold">DA</span>
                                    <input
                                        type="number"
                                        name="price"
                                        required
                                        min="0"
                                        placeholder="0.00"
                                        value={formData.price}
                                        onChange={handleChange}
                                        className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Old Price (Optional)</label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-semibold">DA</span>
                                    <input
                                        type="number"
                                        name="oldPrice"
                                        min="0"
                                        placeholder="0.00"
                                        value={formData.oldPrice || ''}
                                        onChange={handleChange}
                                        className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Stock Quantity</label>
                                <input
                                    type="number"
                                    name="stock"
                                    min="0"
                                    placeholder="0"
                                    value={formData.stock || 0}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sidebar Column */}
                <div className="space-y-8">
                    {/* Organization */}
                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
                        <div className="p-6 border-b border-gray-200 bg-gray-50 flex items-center gap-3 rounded-t-xl">
                            <Layers className="text-primary" size={20} />
                            <h2 className="font-bold text-gray-800">Organization</h2>
                        </div>
                        <div className="p-6 space-y-6">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Category *</label>
                                <select
                                    name="category"
                                    value={formData.category}
                                    onChange={(e) => {
                                        const cat = categories.find(c => c.name === e.target.value);
                                        setFormData(prev => ({
                                            ...prev,
                                            category: e.target.value,
                                            subcategory: cat?.subcategories[0] || ''
                                        }));
                                    }}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all appearance-none bg-white"
                                >
                                    {categories.map(cat => (
                                        <option key={cat.name} value={cat.name}>{cat.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Subcategory *</label>
                                <select
                                    name="subcategory"
                                    value={formData.subcategory}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all appearance-none bg-white"
                                >
                                    {currentCategory?.subcategories.map(sub => (
                                        <option key={sub} value={sub}>{sub}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Media */}
                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
                        <div className="p-6 border-b border-gray-200 bg-gray-50 flex items-center gap-3 rounded-t-xl">
                            <ImageIcon className="text-primary" size={20} />
                            <h2 className="font-bold text-gray-800">Media</h2>
                        </div>
                        <div className="p-6">
                            <ImagePicker
                                label="Product Images"
                                value={formData.image ? [formData.image, ...(formData.images || [])] : []}
                                onChange={(urls) => {
                                    const urlArray = Array.isArray(urls) ? urls : [urls];
                                    setFormData(prev => ({
                                        ...prev,
                                        image: urlArray[0] || '',
                                        images: urlArray.slice(1)
                                    }));
                                }}
                                multiple={true}
                            />
                            <p className="text-xs text-gray-500 mt-2">
                                The first image will be used as the main product image. Reorder or remove images to change the main image.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </form>
    );
}
