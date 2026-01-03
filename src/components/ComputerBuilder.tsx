'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import { Cpu, CircuitBoard, HardDrive, Monitor, Check, Plus, Trash2, ShoppingCart, Search, X, Filter, ArrowUpDown, Fan, Zap, Box } from 'lucide-react';
import { Product } from '@/lib/db';

interface ComputerBuilderProps {
    products: Product[];
}

interface ComponentCategory {
    id: string; // Internal ID for state (e.g., 'cpu')
    name: string; // Display name
    subcategory: string; // DB Subcategory name to filter by
    icon: any;
}

export default function ComputerBuilder({ products }: ComputerBuilderProps) {
    // Define categories and their mapping to DB subcategories
    const categories: ComponentCategory[] = [
        { id: "cpu", name: "Processor", subcategory: "PROCESSEURS", icon: Cpu },
        { id: "cooler", name: "CPU Cooler", subcategory: "REFROIDISSEMENT", icon: Fan },
        { id: "motherboard", name: "Motherboard", subcategory: "CARTES MERES", icon: CircuitBoard },
        { id: "ram", name: "Memory", subcategory: "RAM / MEMOIRE", icon: CircuitBoard },
        { id: "gpu", name: "Graphics Card", subcategory: "CARTES GRAPHIQUES", icon: Monitor },
        { id: "storage", name: "Storage", subcategory: "STOCKAGE", icon: HardDrive },
        { id: "psu", name: "Power Supply", subcategory: "ALIMENTATIONS", icon: Zap },
        { id: "case", name: "Case", subcategory: "BOITIERS", icon: Box },
    ];

    const [selections, setSelections] = useState<Record<string, Product | null>>({});
    const [activeCategory, setActiveCategory] = useState<ComponentCategory | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

    const handleSelect = (product: Product) => {
        if (activeCategory) {
            setSelections(prev => ({ ...prev, [activeCategory.id]: product }));
            setActiveCategory(null); // Close modal
            setSearchQuery(''); // Reset search
        }
    };

    const handleRemove = (catId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        setSelections(prev => {
            const next = { ...prev };
            delete next[catId];
            return next;
        });
    };

    const totalPrice = Object.values(selections).reduce((sum, item) => sum + (item?.price || 0), 0);

    // Filtered options for the active modal
    const modalOptions = useMemo(() => {
        if (!activeCategory) return [];
        return products
            .filter(p => p.subcategory === activeCategory.subcategory)
            .filter(p => p.title.toLowerCase().includes(searchQuery.toLowerCase()))
            .sort((a, b) => sortOrder === 'asc' ? a.price - b.price : b.price - a.price);
    }, [products, activeCategory, searchQuery, sortOrder]);

    return (
        <div className="bg-gray-50 min-h-screen py-8 pb-32">
            <div className="container mx-auto px-4">
                <header className="text-center mb-10">
                    <h1 className="text-4xl font-black uppercase mb-2 tracking-tight">Pro Builder</h1>
                    <p className="text-gray-500">Customize your dream machine with our professional configurator</p>
                </header>

                <div className="flex flex-col lg:flex-row gap-8 items-start">

                    {/* Main Builder Area */}
                    <div className="w-full flex-1 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                        <div className="p-6 border-b border-gray-100 bg-gray-50/50">
                            <h2 className="font-bold text-lg text-gray-800">Components</h2>
                        </div>
                        <div className="divide-y divide-gray-100">
                            {categories.map((cat) => {
                                const selected = selections[cat.id];
                                return (
                                    <div
                                        key={cat.id}
                                        onClick={() => setActiveCategory(cat)}
                                        className={`group p-4 flex items-center gap-4 cursor-pointer hover:bg-gray-50 transition-colors ${!selected ? 'py-6' : ''}`}
                                    >
                                        {/* Icon */}
                                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors ${selected ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400 group-hover:bg-primary/10 group-hover:text-primary'}`}>
                                            {selected ? <Check size={24} /> : <cat.icon size={24} />}
                                        </div>

                                        {/* Content */}
                                        <div className="flex-1">
                                            <div className="flex justify-between items-center mb-1">
                                                <span className="font-bold text-gray-700 text-sm uppercase tracking-wide">{cat.name}</span>
                                                {selected && (
                                                    <span className="font-bold text-primary">{selected.price.toLocaleString()} DA</span>
                                                )}
                                            </div>

                                            {selected ? (
                                                <div className="flex justify-between items-center">
                                                    <h3 className="font-medium text-gray-900 line-clamp-1">{selected.title}</h3>
                                                    <button
                                                        onClick={(e) => handleRemove(cat.id, e)}
                                                        className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors ml-2"
                                                        title="Remove component"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            ) : (
                                                <div className="text-gray-400 text-sm flex items-center gap-2">
                                                    <Plus size={14} />
                                                    Select {cat.name}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Right: Summary Panel */}
                    <div className="hidden lg:block lg:w-80 space-y-6 sticky top-8">
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <h3 className="font-bold text-gray-800 mb-6 flex items-center gap-2">
                                <ShoppingCart size={20} />
                                Summary
                            </h3>

                            <div className="space-y-3 mb-6">
                                <div className="flex justify-between text-gray-600">
                                    <span>Components</span>
                                    <span>{Object.keys(selections).length} / {categories.length}</span>
                                </div>
                                <div className="h-px bg-gray-100" />
                                <div className="flex justify-between items-center text-lg font-bold">
                                    <span>Total</span>
                                    <span className="text-primary">{totalPrice.toLocaleString()} DA</span>
                                </div>
                            </div>

                            <button
                                className="w-full py-3 bg-primary text-white font-bold rounded-lg hover:bg-red-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary/30"
                                disabled={totalPrice === 0}
                                onClick={() => {
                                    const ids = Object.values(selections)
                                        .filter((p): p is Product => p !== null)
                                        .map(p => p.id)
                                        .join(',');
                                    const url = `/computer/checkout?p=${ids}`;
                                    window.location.href = url;
                                }}
                            >
                                Checkout Configuration
                            </button>
                        </div>
                    </div>

                </div>
            </div>


            {/* Mobile Sticky Bottom Bar */}
            <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] lg:hidden z-40">
                <div className="flex items-center gap-4 max-w-7xl mx-auto">
                    <div className="flex-1">
                        <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-0.5">Total Estimate</p>
                        <p className="text-xl font-black text-primary">{totalPrice.toLocaleString()} DA</p>
                    </div>
                    <button
                        className="py-3 px-8 bg-primary text-white font-bold rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary/30 whitespace-nowrap"
                        disabled={totalPrice === 0}
                        onClick={() => {
                            const ids = Object.values(selections)
                                .filter((p): p is Product => p !== null)
                                .map(p => p.id)
                                .join(',');
                            const url = `/computer/checkout?p=${ids}`;
                            window.location.href = url;
                        }}
                    >
                        Checkout
                    </button>
                </div>
            </div>

            {/* Selection Modal */}
            {
                activeCategory && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center sm:p-4 bg-gray-50 sm:bg-black/60 sm:backdrop-blur-sm animate-in fade-in duration-200">
                        <div className="bg-white max-sm:h-full max-sm:w-full sm:rounded-2xl w-full max-w-4xl sm:max-h-[90vh] flex flex-col shadow-2xl animate-in zoom-in-95 duration-200 h-full sm:h-auto">
                            {/* Modal Header */}
                            <div className="p-4 sm:p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50 sm:rounded-t-2xl">
                                <div>
                                    <h3 className="text-xl font-black text-gray-800 flex items-center gap-2">
                                        <activeCategory.icon className="text-primary" />
                                        <span>{activeCategory.name}</span>
                                    </h3>
                                    <p className="text-gray-500 text-sm mt-1">{modalOptions.length} products available</p>
                                </div>
                                <button
                                    onClick={() => setActiveCategory(null)}
                                    className="p-2 hover:bg-gray-200 rounded-full transition-colors text-gray-500 bg-white border border-gray-200 sm:border-transparent"
                                >
                                    <X size={24} />
                                </button>
                            </div>

                            {/* Toolbar */}
                            <div className="p-4 border-b border-gray-100 gap-4 flex flex-col sm:flex-row">
                                <div className="relative flex-1">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                    <input
                                        type="text"
                                        placeholder={`Search ${activeCategory.name}...`}
                                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        autoFocus
                                    />
                                </div>
                                <button
                                    onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
                                    className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 font-medium text-sm transition-colors justify-center sm:w-auto w-full"
                                >
                                    <ArrowUpDown size={16} />
                                    Price: {sortOrder === 'asc' ? 'Low to High' : 'High to Low'}
                                </button>
                            </div>

                            {/* Product Grid */}
                            <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-gray-50">
                                {modalOptions.length > 0 ? (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {modalOptions.map(product => (
                                            <div
                                                key={product.id}
                                                onClick={() => handleSelect(product)}
                                                className="bg-white border border-gray-200 rounded-xl p-0 cursor-pointer hover:border-primary hover:shadow-md transition-all group flex flex-row sm:flex-col items-stretch gap-0 relative overflow-hidden"
                                            >
                                                <BuilderItemImage
                                                    images={product.images ? [product.image, ...product.images] : [product.image]}
                                                    title={product.title}
                                                />
                                                <div className="flex-1 flex flex-col sm:h-full p-3 sm:p-4">
                                                    <h4 className="font-bold text-gray-800 text-sm line-clamp-2 leading-tight mb-2 group-hover:text-primary transition-colors">
                                                        {product.title}
                                                    </h4>
                                                    <div className="mt-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1">
                                                        <span className="text-[10px] sm:text-xs text-gray-500 font-medium bg-gray-100 px-2 py-1 rounded hidden sm:inline-block">
                                                            {product.brand}
                                                        </span>
                                                        <span className="font-bold text-primary text-sm sm:text-base">
                                                            {product.price.toLocaleString()} DA
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="h-full flex flex-col items-center justify-center text-center p-8 text-gray-400">
                                        <Filter size={48} className="mb-4 opacity-20" />
                                        <p className="font-medium">No components found matching your search</p>
                                        <button
                                            onClick={() => setSearchQuery('')}
                                            className="mt-4 text-primary hover:underline font-bold text-sm"
                                        >
                                            Clear Search
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )
            }
        </div>
    );
}

// Helper component for the image with carousel
function BuilderItemImage({ images, title }: { images: string[], title: string }) {
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [isHovered, setIsHovered] = useState(false);
    const [isTouching, setIsTouching] = useState(false);

    // Combine main image with additional images for the gallery
    const allImages = images.filter((img, index, self) => self.indexOf(img) === index);
    const currentImage = allImages[currentImageIndex];

    // Touch State for Swipe & Auto-Play
    const [touchStart, setTouchStart] = useState<number | null>(null);
    const [touchEnd, setTouchEnd] = useState<number | null>(null);
    const [isLongPress, setIsLongPress] = useState(false);
    const minSwipeDistance = 50;
    const touchTimer = useRef<NodeJS.Timeout | null>(null);

    const onTouchStart = (e: React.TouchEvent) => {
        setIsTouching(true);
        setTouchEnd(null);
        setTouchStart(e.targetTouches[0].clientX);
        setIsLongPress(false);

        // Start long-press timer
        touchTimer.current = setTimeout(() => {
            setIsLongPress(true);
            nextImage(); // Immediate switch on hold
        }, 200);
    };

    const onTouchMove = (e: React.TouchEvent) => {
        setTouchEnd(e.targetTouches[0].clientX);
    };

    const onTouchEnd = () => {
        setIsTouching(false);
        if (touchTimer.current) clearTimeout(touchTimer.current);

        if (!touchStart || !touchEnd) return;
        const distance = touchStart - touchEnd;
        const isLeftSwipe = distance > minSwipeDistance;
        const isRightSwipe = distance < -minSwipeDistance;

        if (isLeftSwipe) {
            nextImage();
        } else if (isRightSwipe) {
            prevImage();
        }
    };

    const nextImage = () => {
        setCurrentImageIndex((prev) => (prev + 1) % allImages.length);
    };

    const prevImage = () => {
        setCurrentImageIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
    };

    // Auto-switch on Hover or Touch (Hold)
    useEffect(() => {
        let interval: NodeJS.Timeout;
        if ((isHovered || (isTouching && isLongPress)) && allImages.length > 1) {
            interval = setInterval(() => {
                nextImage();
            }, 2000);
        }
        return () => clearInterval(interval);
    }, [isHovered, isTouching, isLongPress, allImages.length]);

    // Intercept click if it was a long press / swipe interaction
    const handleImageClick = (e: React.MouseEvent) => {
        if (isLongPress) {
            e.preventDefault();
            e.stopPropagation();
        }
    };

    return (
        <div
            className="w-28 sm:w-full sm:aspect-square bg-white flex items-center justify-center relative overflow-hidden shrink-0 touch-pan-y"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
            onClick={handleImageClick}
        >
            <img
                key={currentImage}
                src={currentImage}
                alt={title}
                className="object-contain w-full h-full p-2 sm:p-4 mix-blend-multiply group-hover:scale-110 transition-transform duration-300 animate-fadeSlideIn"
                onError={(e) => { (e.target as HTMLImageElement).src = 'https://placehold.co/200x200?text=No+Image' }}
            />

            {/* Navigation Arrows (Always visible on mobile, visible on hover desk) */}
            {allImages.length > 1 && (
                <>
                    <button
                        onClick={(e) => { e.preventDefault(); e.stopPropagation(); prevImage(); }}
                        className={`absolute left-1 top-1/2 -translate-y-1/2 w-6 h-6 bg-white/90 hover:bg-white rounded-full shadow-md flex items-center justify-center text-gray-700 hover:text-primary transition-colors z-10 ${!isHovered ? 'sm:opacity-0' : 'sm:opacity-100'} transition-opacity duration-200`}
                    >
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
                    </button>
                    <button
                        onClick={(e) => { e.preventDefault(); e.stopPropagation(); nextImage(); }}
                        className={`absolute right-1 top-1/2 -translate-y-1/2 w-6 h-6 bg-white/90 hover:bg-white rounded-full shadow-md flex items-center justify-center text-gray-700 hover:text-primary transition-colors z-10 ${!isHovered ? 'sm:opacity-0' : 'sm:opacity-100'} transition-opacity duration-200`}
                    >
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>
                    </button>

                    {/* Dots Indicator */}
                    <div className={`absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1 z-10 ${!isHovered ? 'sm:opacity-0' : 'sm:opacity-100'} transition-opacity duration-200`}>
                        {allImages.map((_, idx) => (
                            <div
                                key={idx}
                                className={`w-1 h-1 rounded-full transition-colors ${idx === currentImageIndex ? 'bg-primary' : 'bg-gray-300'}`}
                            />
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}
