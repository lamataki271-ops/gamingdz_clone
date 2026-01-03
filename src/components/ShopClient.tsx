'use client';

import ProductCard from "@/components/ProductCard";
import { ChevronDown, Filter, ChevronRight, ChevronLeft, LayoutGrid, List, Search, X } from "lucide-react";
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Suspense, useState, useEffect, useMemo } from 'react';
import { Product } from '@/lib/db';

const ITEMS_PER_PAGE_DEFAULT = 10;

interface ShopClientProps {
    initialProducts: Product[];
    brands: string[];
}

export default function ShopClient({ initialProducts, brands = [] }: ShopClientProps) {
    const router = useRouter();
    const searchParams = useSearchParams();

    // Get filters from URL
    const query = searchParams.get('q')?.toLowerCase() || '';
    const categoryParam = searchParams.get('category');
    const subcategoryParam = searchParams.get('subcategory');
    const minPriceParam = searchParams.get('min_price');
    const maxPriceParam = searchParams.get('max_price');
    const brandParam = searchParams.get('brand');
    const pageParam = Number(searchParams.get('page')) || 1;
    const limitParam = Number(searchParams.get('limit')) || ITEMS_PER_PAGE_DEFAULT;

    // Local state for inputs
    const [priceRange, setPriceRange] = useState({
        min: minPriceParam || '',
        max: maxPriceParam || ''
    });

    // Expanded state for sidebar categories (defaults to active category)
    const [expandedCategory, setExpandedCategory] = useState<string | null>(categoryParam);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [showMobileFilters, setShowMobileFilters] = useState(false);

    const [categories, setCategories] = useState<{ name: string, subcategories: string[] }[]>([]);

    // Brand Logic
    const [brandPage, setBrandPage] = useState(1);
    const BRANDS_PER_PAGE = 5;

    const FAMOUS_BRANDS = [
        "MSI", "ASUS", "Corsair", "Gigabyte", "NVIDIA", "AMD", "Intel",
        "Logitech", "Razer", "Samsung", "Kingston", "Cooler Master",
        "NZXT", "DeepCool", "Lian Li", "HyperX", "Western Digital", "Seagate"
    ];

    const sortedBrands = useMemo(() => {
        return [...brands].sort((a, b) => {
            const aIsFamous = FAMOUS_BRANDS.includes(a);
            const bIsFamous = FAMOUS_BRANDS.includes(b);
            if (aIsFamous && !bIsFamous) return -1;
            if (!aIsFamous && bIsFamous) return 1;
            return a.localeCompare(b);
        });
    }, [brands]);

    const totalBrandPages = Math.ceil(sortedBrands.length / BRANDS_PER_PAGE);
    const displayedBrands = sortedBrands.slice((brandPage - 1) * BRANDS_PER_PAGE, brandPage * BRANDS_PER_PAGE);

    useEffect(() => {
        fetch('/api/categories')
            .then(res => res.json())
            .then(data => setCategories(data))
            .catch(err => console.error('Failed to load categories', err));
    }, []);

    useEffect(() => {
        if (categoryParam) {
            setExpandedCategory(categoryParam);
        }
    }, [categoryParam]);

    // Update local state when URL params change
    useEffect(() => {
        setPriceRange({
            min: minPriceParam || '',
            max: maxPriceParam || ''
        });
    }, [minPriceParam, maxPriceParam]);

    // Filter Logic
    const filteredProducts = useMemo(() => {
        return initialProducts.filter(product => {
            const matchesQuery = product.title.toLowerCase().includes(query) ||
                product.category.toLowerCase().includes(query) ||
                product.brand.toLowerCase().includes(query);
            const matchesCategory = categoryParam ? product.category === categoryParam : true;
            const matchesSubcategory = subcategoryParam ? product.subcategory === subcategoryParam : true;
            const matchesBrand = brandParam ? product.brand === brandParam : true;

            const price = product.price;
            const min = minPriceParam ? Number(minPriceParam) : 0;
            const max = maxPriceParam ? Number(maxPriceParam) : Infinity;
            const matchesPrice = price >= min && price <= max;

            return matchesQuery && matchesCategory && matchesSubcategory && matchesBrand && matchesPrice;
        });
    }, [initialProducts, query, categoryParam, subcategoryParam, brandParam, minPriceParam, maxPriceParam]);

    const sortParam = searchParams.get('sort') || 'price_asc';

    // Sort Logic
    const sortedProducts = useMemo(() => {
        return [...filteredProducts].sort((a, b) => {
            switch (sortParam) {
                case 'price_asc':
                    return a.price - b.price;
                case 'price_desc':
                    return b.price - a.price;
                case 'stock_desc':
                    return b.stock - a.stock;
                case 'stock_asc':
                    return a.stock - b.stock;
                default:
                    return a.price - b.price;
            }
        });
    }, [filteredProducts, sortParam]);

    // Pagination Logic
    const totalPages = Math.ceil(sortedProducts.length / limitParam);
    const paginatedProducts = sortedProducts.slice((pageParam - 1) * limitParam, pageParam * limitParam);

    // Navigation Handlers
    const updateFilter = (key: string, value: string | null) => {
        const params = new URLSearchParams(searchParams.toString());
        if (value) {
            params.set(key, value);
            // If changing category, clear subcategory and search query
            if (key === 'category') {
                params.delete('subcategory');
                params.delete('q');
            }
            if (key === 'subcategory') {
                params.delete('q');
            }
        } else {
            params.delete(key);
            if (key === 'category') {
                params.delete('subcategory');
            }
        }
        params.set('page', '1');
        router.push(`/shop?${params.toString()}`);
    };

    const applyPriceFilter = () => {
        const params = new URLSearchParams(searchParams.toString());
        if (priceRange.min) params.set('min_price', priceRange.min);
        else params.delete('min_price');

        if (priceRange.max) params.set('max_price', priceRange.max);
        else params.delete('max_price');

        params.set('page', '1');
        router.push(`/shop?${params.toString()}`);
    };

    const changePage = (newPage: number) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set('page', newPage.toString());
        router.push(`/shop?${params.toString()}`);
    };

    const changeLimit = (newLimit: number) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set('limit', newLimit.toString());
        params.set('page', '1');
        router.push(`/shop?${params.toString()}`);
    };

    // Helper to generate pagination numbers with ellipses
    const getPaginationNumbers = () => {
        const delta = 1; // Number of pages to show around current page
        const range = [];
        const rangeWithDots = [];
        let l;

        for (let i = 1; i <= totalPages; i++) {
            if (i === 1 || i === totalPages || (i >= pageParam - delta && i <= pageParam + delta)) {
                range.push(i);
            }
        }

        for (let i of range) {
            if (l) {
                if (i - l === 2) {
                    rangeWithDots.push(l + 1);
                } else if (i - l !== 1) {
                    rangeWithDots.push('...');
                }
            }
            rangeWithDots.push(i);
            l = i;
        }

        return rangeWithDots;
    };

    // const brands = [
    //     "ASUS", "MSI", "Gigabyte", "Corsair", "Logitech", "Razer", "Intel", "AMD"
    // ];

    return (
        <div className="container mx-auto px-4 py-8">
            {/* Breadcrumb */}
            <div className="text-sm text-gray-500 mb-8 flex items-center gap-2">
                <Link href="/" className="hover:text-primary transition-colors">Home</Link>
                <span>/</span>
                <Link href="/shop" className={`hover:text-primary transition-colors ${!categoryParam ? 'font-bold text-black' : ''}`}>Shop</Link>
                {categoryParam && (
                    <>
                        <span>/</span>
                        <span className={`${!subcategoryParam ? 'font-bold text-black' : ''}`}>{categoryParam}</span>
                    </>
                )}
                {subcategoryParam && (
                    <>
                        <span>/</span>
                        <span className="font-bold text-black">{subcategoryParam}</span>
                    </>
                )}
            </div>

            <div className="flex flex-col lg:flex-row gap-8">
                {/* Sidebar Filters */}
                <aside className={`
                    lg:block lg:w-64 lg:static lg:bg-transparent lg:shadow-none lg:p-0 lg:h-auto lg:overflow-visible
                    ${showMobileFilters ? 'fixed inset-0 z-50 bg-white p-6 overflow-y-auto' : 'hidden'}
                `}>
                    <div className="flex justify-between items-center mb-6 lg:hidden">
                        <h2 className="text-xl font-bold">Filters</h2>
                        <button onClick={() => setShowMobileFilters(false)} className="p-2 hover:bg-gray-100 rounded-full">
                            <X size={24} />
                        </button>
                    </div>

                    <div className="space-y-8">
                        {/* Categories */}
                        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                                <List size={20} /> Categories
                            </h3>
                            <div className="space-y-2">
                                {categories.map(cat => {
                                    // Calculate category count
                                    const categoryCount = initialProducts.filter(p => p.category === cat.name).length;

                                    return (
                                        <div key={cat.name} className="border-b border-gray-100 last:border-0 pb-2 last:pb-0">
                                            <button
                                                onClick={() => {
                                                    if (expandedCategory === cat.name) {
                                                        setExpandedCategory(null);
                                                    } else {
                                                        setExpandedCategory(cat.name);
                                                        updateFilter('category', cat.name);
                                                    }
                                                }}
                                                className={`w-full flex items-center justify-between text-left hover:text-primary transition-colors ${categoryParam === cat.name ? 'text-primary font-bold' : 'text-gray-600'}`}
                                            >
                                                <span className="flex items-center gap-2">
                                                    {cat.name}
                                                    <span className="text-xs text-gray-400 font-normal">({categoryCount})</span>
                                                </span>
                                                {cat.subcategories.length > 0 && (
                                                    <ChevronDown size={16} className={`transition-transform ${expandedCategory === cat.name ? 'rotate-180' : ''}`} />
                                                )}
                                            </button>

                                            {/* Subcategories */}
                                            {expandedCategory === cat.name && (
                                                <div className="pl-4 mt-2 space-y-1 border-l-2 border-gray-100 ml-1">
                                                    {cat.subcategories.map(sub => {
                                                        // Calculate subcategory count
                                                        const subcategoryCount = initialProducts.filter(p => p.subcategory === sub).length;

                                                        return (
                                                            <button
                                                                key={sub}
                                                                onClick={() => updateFilter('subcategory', sub)}
                                                                className={`flex items-center justify-between text-sm w-full text-left py-1 hover:text-primary transition-colors ${subcategoryParam === sub ? 'text-primary font-bold' : 'text-gray-500'}`}
                                                            >
                                                                <span>{sub}</span>
                                                                <span className="text-xs text-gray-400">({subcategoryCount})</span>
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Price Filter */}
                        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                                <Filter size={20} /> Price
                            </h3>
                            <div className="space-y-4">
                                <div className="flex items-center gap-2">
                                    <input
                                        type="number"
                                        placeholder="Min"
                                        value={priceRange.min}
                                        onChange={(e) => setPriceRange(prev => ({ ...prev, min: e.target.value }))}
                                        onKeyDown={(e) => e.key === 'Enter' && applyPriceFilter()}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-primary"
                                    />
                                    <span className="text-gray-400">-</span>
                                    <input
                                        type="number"
                                        placeholder="Max"
                                        value={priceRange.max}
                                        onChange={(e) => setPriceRange(prev => ({ ...prev, max: e.target.value }))}
                                        onKeyDown={(e) => e.key === 'Enter' && applyPriceFilter()}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-primary"
                                    />
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={applyPriceFilter}
                                        className="flex-1 bg-primary text-white py-2 rounded-lg text-sm font-bold hover:bg-red-700 transition-colors"
                                    >
                                        Apply
                                    </button>
                                    <button
                                        onClick={() => {
                                            setPriceRange({ min: '', max: '' });
                                            const params = new URLSearchParams(searchParams.toString());
                                            params.delete('min_price');
                                            params.delete('max_price');
                                            params.set('page', '1');
                                            router.push(`/shop?${params.toString()}`);
                                        }}
                                        className="px-3 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50"
                                    >
                                        Reset
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Brands */}
                        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="font-bold text-lg">Brands</h3>
                                {totalBrandPages > 1 && (
                                    <span className="text-xs text-gray-400">
                                        Page {brandPage} of {totalBrandPages}
                                    </span>
                                )}
                            </div>
                            <div className="space-y-3 min-h-[180px]">
                                {displayedBrands.map(brand => (
                                    <label key={brand} className="flex items-center gap-3 cursor-pointer group">
                                        <div className={`w-5 h-5 border-2 rounded transition-all duration-200 flex items-center justify-center ${brandParam === brand ? 'bg-primary border-primary' : 'border-gray-300 group-hover:border-primary'}`}>
                                            {brandParam === brand && <div className="w-2.5 h-2.5 bg-white rounded-sm" />}
                                        </div>
                                        <input
                                            type="radio"
                                            name="brand"
                                            className="hidden"
                                            checked={brandParam === brand}
                                            onClick={() => updateFilter('brand', brandParam === brand ? null : brand)}
                                            readOnly
                                        />
                                        <span className={`text-sm font-medium transition-colors duration-200 ${brandParam === brand ? 'text-primary' : 'text-gray-600 group-hover:text-primary'}`}>
                                            {brand}
                                        </span>
                                    </label>
                                ))}
                            </div>

                            {totalBrandPages > 1 && (
                                <div className="flex flex-wrap gap-1.5 mt-4 pt-4 border-t border-gray-100">
                                    <button
                                        onClick={() => setBrandPage(p => Math.max(1, p - 1))}
                                        disabled={brandPage === 1}
                                        className="w-7 h-7 flex items-center justify-center text-xs rounded border border-gray-200 text-gray-500 hover:border-primary hover:text-primary disabled:opacity-30 disabled:hover:border-gray-200 disabled:hover:text-gray-500 transition-colors"
                                    >
                                        <ChevronLeft size={14} />
                                    </button>

                                    {(() => {
                                        const delta = 1;
                                        const range = [];
                                        for (let i = 1; i <= totalBrandPages; i++) {
                                            if (i === 1 || i === totalBrandPages || (i >= brandPage - delta && i <= brandPage + delta)) {
                                                range.push(i);
                                            }
                                        }

                                        const rangeWithDots = [];
                                        let l;
                                        for (let i of range) {
                                            if (l) {
                                                if (i - l === 2) {
                                                    rangeWithDots.push(l + 1);
                                                } else if (i - l !== 1) {
                                                    rangeWithDots.push('...');
                                                }
                                            }
                                            rangeWithDots.push(i);
                                            l = i;
                                        }

                                        return rangeWithDots.map((pageNum, idx) => (
                                            pageNum === '...' ? (
                                                <span key={`dots-${idx}`} className="w-7 h-7 flex items-center justify-center text-xs text-gray-400">...</span>
                                            ) : (
                                                <button
                                                    key={pageNum}
                                                    onClick={() => setBrandPage(Number(pageNum))}
                                                    className={`w-7 h-7 flex items-center justify-center text-xs rounded font-bold transition-colors ${brandPage === pageNum
                                                        ? 'bg-primary text-white border border-primary'
                                                        : 'border border-gray-200 text-gray-600 hover:border-primary hover:text-primary'
                                                        }`}
                                                >
                                                    {pageNum}
                                                </button>
                                            )
                                        ));
                                    })()}

                                    <button
                                        onClick={() => setBrandPage(p => Math.min(totalBrandPages, p + 1))}
                                        disabled={brandPage === totalBrandPages}
                                        className="w-7 h-7 flex items-center justify-center text-xs rounded border border-gray-200 text-gray-500 hover:border-primary hover:text-primary disabled:opacity-30 disabled:hover:border-gray-200 disabled:hover:text-gray-500 transition-colors"
                                    >
                                        <ChevronRight size={14} />
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </aside>

                {/* Main Content */}
                <main className="flex-1">
                    {/* Toolbar */}
                    <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm mb-6 flex flex-col sm:flex-row justify-between items-center gap-4">
                        <div className="flex items-center justify-between w-full sm:w-auto gap-4">
                            <button
                                onClick={() => setShowMobileFilters(!showMobileFilters)}
                                className="lg:hidden flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg font-bold hover:bg-red-700 transition-colors"
                            >
                                <Filter size={16} />
                                Filters
                            </button>
                            <p className="text-gray-500 text-sm">
                                Showing <span className="font-bold text-gray-900">{paginatedProducts.length}</span> of <span className="font-bold text-gray-900">{sortedProducts.length}</span> products
                            </p>
                        </div>

                        <div className="grid grid-cols-2 sm:flex items-center gap-2 w-full sm:w-auto">
                            <div className="flex items-center justify-center gap-2 px-3 py-2 bg-gray-50 rounded-lg border border-gray-200 text-sm">
                                <span className="text-gray-500 whitespace-nowrap">Show:</span>
                                <div
                                    className="relative group cursor-pointer flex items-center gap-1 font-bold"
                                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                >
                                    {limitParam}
                                    <ChevronDown size={14} />
                                    {/* Dropdown */}
                                    {isDropdownOpen && (
                                        <div className="absolute top-full right-0 w-32 bg-white border border-gray-200 shadow-lg z-10 rounded-md overflow-hidden mt-2">
                                            {[10, 20, 50].map(limit => (
                                                <div
                                                    key={limit}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        changeLimit(limit);
                                                        setIsDropdownOpen(false);
                                                    }}
                                                    className={`p-2 hover:bg-gray-50 ${limitParam === limit ? 'bg-gray-50 font-bold text-primary' : ''}`}
                                                >
                                                    {limit}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-center justify-center gap-2 px-3 py-2 bg-gray-50 rounded-lg border border-gray-200 text-sm">
                                <span className="text-gray-500 whitespace-nowrap hidden xs:inline">Sort:</span>
                                <select
                                    className="bg-transparent font-bold focus:outline-none cursor-pointer w-full"
                                    value={searchParams.get('sort') || 'price_asc'}
                                    onChange={(e) => {
                                        const params = new URLSearchParams(searchParams.toString());
                                        params.set('sort', e.target.value);
                                        router.push(`/shop?${params.toString()}`);
                                    }}
                                >
                                    <option value="price_asc">Price: Low to High</option>
                                    <option value="price_desc">Price: High to Low</option>
                                    <option value="stock_desc">Stock: High to Low</option>
                                    <option value="stock_asc">Stock: Low to High</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Product Grid */}
                    {paginatedProducts.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {paginatedProducts.map(product => (
                                <ProductCard
                                    key={product.id}
                                    {...product}
                                    oldPrice={product.oldPrice || undefined}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                            <Search size={48} className="mx-auto text-gray-300 mb-4" />
                            <h3 className="text-lg font-bold text-gray-900 mb-2">No products found</h3>
                            <p className="text-gray-500 mb-6">Try adjusting your filters or search query</p>
                            <button
                                onClick={() => router.push('/shop')}
                                className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-red-700 font-bold"
                            >
                                Clear All Filters
                            </button>
                        </div>
                    )}

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="mt-12 flex justify-center gap-2">
                            <button
                                onClick={() => changePage(pageParam - 1)}
                                disabled={pageParam === 1}
                                className="w-10 h-10 flex items-center justify-center rounded-lg border border-gray-200 hover:border-primary hover:text-primary disabled:opacity-50 disabled:hover:border-gray-200 disabled:hover:text-gray-400 transition-colors"
                            >
                                <ChevronLeft size={20} />
                            </button>

                            {getPaginationNumbers().map((pageNum, idx) => (
                                pageNum === '...' ? (
                                    <span key={`dots-${idx}`} className="w-10 h-10 flex items-center justify-center text-gray-400">...</span>
                                ) : (
                                    <button
                                        key={pageNum}
                                        onClick={() => changePage(Number(pageNum))}
                                        className={`w-10 h-10 flex items-center justify-center rounded-lg font-bold transition-colors ${pageParam === pageNum ? 'bg-primary text-white' : 'border border-gray-200 hover:border-primary hover:text-primary'}`}
                                    >
                                        {pageNum}
                                    </button>
                                )
                            ))}

                            <button
                                onClick={() => changePage(pageParam + 1)}
                                disabled={pageParam === totalPages}
                                className="w-10 h-10 flex items-center justify-center rounded-lg border border-gray-200 hover:border-primary hover:text-primary disabled:opacity-50 disabled:hover:border-gray-200 disabled:hover:text-gray-400 transition-colors"
                            >
                                <ChevronRight size={20} />
                            </button>
                        </div>
                    )}
                </main>
            </div >
        </div >
    );
}
