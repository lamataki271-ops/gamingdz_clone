'use client';

import { useState, useEffect, use } from 'react';
import { Share2, Star, Check, Truck, ChevronLeft, ChevronRight, XCircle } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import QuickOrderForm from '@/components/store/QuickOrderForm';

interface Product {
    id: number;
    title: string;
    price: number;
    oldPrice?: number | null;
    image: string;
    sku: string;
    brand: string;
    category: string;
    subcategory: string;
    description: string;
    availability: string;
    stock: number;
    images: string[];
}

export default function ProductPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('description');
    const [mainImage, setMainImage] = useState('');
    const [isHovered, setIsHovered] = useState(false);
    const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);

    // Touch State for Swipe
    const [touchStart, setTouchStart] = useState<number | null>(null);
    const [touchEnd, setTouchEnd] = useState<number | null>(null);
    const minSwipeDistance = 50;

    // Auto-scroll Logic (Hover only - disabled on mobile)
    useEffect(() => {
        if (!product || product.images.length <= 1 || !isHovered) return;

        const interval = setInterval(() => {
            nextImage();
        }, 3000); // Change every 3 seconds

        return () => clearInterval(interval);
    }, [mainImage, isHovered, product]);

    const nextImage = () => {
        if (!product) return;
        const currentIndex = product.images.indexOf(mainImage);
        const nextIndex = (currentIndex + 1) % product.images.length;
        setMainImage(product.images[nextIndex]);
    };

    const prevImage = () => {
        if (!product) return;
        const currentIndex = product.images.indexOf(mainImage);
        const prevIndex = (currentIndex - 1 + product.images.length) % product.images.length;
        setMainImage(product.images[prevIndex]);
    };

    const onTouchStart = (e: React.TouchEvent) => {
        setTouchEnd(null);
        setTouchStart(e.targetTouches[0].clientX);
    };

    const onTouchMove = (e: React.TouchEvent) => {
        setTouchEnd(e.targetTouches[0].clientX);
    };

    const onTouchEnd = () => {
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

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const res = await fetch(`/api/products/${id}`);
                if (!res.ok) throw new Error('Product not found');
                const data = await res.json();

                // Transform data if needed, or rely on API matching
                const mappedProduct: Product = {
                    ...data,
                    sku: `SKU-${data.id}`, // Generate if missing
                    stock: data.stock || 0,
                    availability: data.stock > 0 ? "In Stock" : "Out of Stock",
                    images: data.images && data.images.length > 0 ? [data.image, ...data.images] : [data.image],
                    description: data.description || "No description available.",
                    subcategory: data.subcategory || ""
                };

                setProduct(mappedProduct);
                setMainImage(mappedProduct.images[0]);

                // Fetch Related Products
                if (mappedProduct.category) {
                    const relatedRes = await fetch(`/api/products?category=${encodeURIComponent(mappedProduct.category)}&exclude=${mappedProduct.id}&limit=4`);
                    if (relatedRes.ok) {
                        const relatedData = await relatedRes.json();
                        setRelatedProducts(relatedData.products || []);
                    }
                }

            } catch (error) {
                console.error("Failed to fetch product", error);
            } finally {
                setLoading(false);
            }
        };

        if (id) fetchProduct();
    }, [id]);

    if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
    if (!product) return <div className="min-h-screen flex items-center justify-center">Product not found.</div>;

    return (
        <div className="bg-white py-8">
            <div className="container mx-auto px-4">
                {/* Breadcrumb */}
                <div className="text-sm text-gray-500 mb-8">
                    Home / {product.category} / <span className="text-black font-bold">{product.title}</span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 mb-12 lg:mb-16">
                    {/* Left: Image Gallery */}
                    <div className="space-y-4">
                        <div
                            className="bg-white p-1 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden relative group aspect-square flex items-center justify-center mb-6 touch-pan-y"
                            onMouseEnter={() => setIsHovered(true)}
                            onMouseLeave={() => setIsHovered(false)}
                            onTouchStart={onTouchStart}
                            onTouchMove={onTouchMove}
                            onTouchEnd={onTouchEnd}
                        >
                            {/* Carousel Track */}
                            <div
                                className="flex w-full h-full transition-transform duration-500 ease-out"
                                style={{ transform: `translateX(-${product.images.indexOf(mainImage) * 100}%)` }}
                            >
                                {product.images.map((img, idx) => (
                                    <div key={idx} className="w-full h-full p-4 flex-[0_0_100%] flex items-center justify-center">
                                        <img
                                            src={img}
                                            alt={`${product.title} - View ${idx + 1}`}
                                            className="w-full h-full object-contain mix-blend-multiply"
                                            onError={(e) => { (e.target as HTMLImageElement).src = 'https://placehold.co/1200x1200?text=High+Res+Image' }}
                                            draggable={false}
                                        />
                                    </div>
                                ))}
                            </div>

                            {/* Badge */}
                            {product.oldPrice && (
                                <div className="absolute top-6 left-6 bg-red-600 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg shadow-red-500/20 z-10 animate-in fade-in zoom-in duration-300">
                                    SAVE {(100 - (product.price / product.oldPrice) * 100).toFixed(0)}%
                                </div>
                            )}

                            {/* Navigation Arrows (Desktop) */}
                            {product.images.length > 1 && (
                                <>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); prevImage(); }}
                                        className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 md:w-12 md:h-12 bg-white/80 hover:bg-white text-gray-800 hover:text-primary rounded-full shadow-xl shadow-black/5 hidden md:flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-4 group-hover:translate-x-0 z-20 backdrop-blur-sm border border-white/50"
                                        aria-label="Previous image"
                                    >
                                        <ChevronLeft size={24} className="md:w-6 md:h-6" />
                                    </button>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); nextImage(); }}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 md:w-12 md:h-12 bg-white/80 hover:bg-white text-gray-800 hover:text-primary rounded-full shadow-xl shadow-black/5 hidden md:flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 transform -translate-x-4 group-hover:translate-x-0 z-20 backdrop-blur-sm border border-white/50"
                                        aria-label="Next image"
                                    >
                                        <ChevronRight size={24} className="md:w-6 md:h-6" />
                                    </button>
                                </>
                            )}
                        </div>

                        {/* Mobile Dots Indicator (Outside Container) */}
                        {product.images.length > 1 && (
                            <div className="flex justify-center gap-2 md:hidden">
                                {product.images.map((_, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => setMainImage(product.images[idx])}
                                        className={`w-2 h-2 rounded-full transition-all duration-300 ${mainImage === product.images[idx]
                                            ? 'bg-primary w-6'
                                            : 'bg-gray-300 hover:bg-gray-400'
                                            }`}
                                        aria-label={`Go to slide ${idx + 1}`}
                                    />
                                ))}
                            </div>
                        )}

                        {/* Thumbnails (Hidden on Mobile) */}
                        <div className="hidden md:grid grid-cols-5 gap-3 md:gap-4 px-2">
                            {product.images.map((img, idx) => (
                                <div
                                    key={idx}
                                    className={`relative aspect-square rounded-2xl cursor-pointer overflow-hidden transition-all duration-300 ${mainImage === img
                                        ? 'ring-2 ring-primary ring-offset-2 scale-95 opacity-100 shadow-md bg-gray-50'
                                        : 'ring-1 ring-gray-100 hover:ring-gray-300 opacity-60 hover:opacity-100 hover:scale-105 bg-white'
                                        }`}
                                    onClick={() => setMainImage(img)}
                                >
                                    <img
                                        src={img}
                                        alt={`View ${idx + 1}`}
                                        className="w-full h-full object-contain p-2 mix-blend-multiply"
                                        onError={(e) => { (e.target as HTMLImageElement).src = 'https://placehold.co/200x200?text=No+Image' }}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Right: Product Info */}
                    <div>
                        <h1 className="text-xl md:text-3xl font-bold mb-3 md:mb-4 text-gray-900">{product.title}</h1>

                        <div className="flex flex-wrap items-center gap-2 md:gap-4 mb-4 md:mb-6 text-xs md:text-sm">
                            <div className="flex items-center text-yellow-400">
                                {[...Array(5)].map((_, i) => <Star key={i} size={14} className="md:w-4 md:h-4" fill="currentColor" />)}
                            </div>
                            <span className="text-gray-300 hidden md:inline">|</span>
                            {product.stock > 0 ? (
                                <span className="text-green-600 font-bold flex items-center gap-1">
                                    <Check size={14} className="md:w-4 md:h-4" /> In Stock
                                </span>
                            ) : (
                                <span className="text-red-600 font-bold flex items-center gap-1">
                                    <XCircle size={14} className="md:w-4 md:h-4" /> Out of Stock
                                </span>
                            )}
                        </div>

                        <div className="flex items-baseline gap-3 mb-6">
                            <span className="text-3xl md:text-4xl font-bold text-primary">{product.price.toLocaleString()} DA</span>
                            {product.oldPrice && (
                                <span className="text-lg md:text-xl text-gray-400 line-through">{product.oldPrice.toLocaleString()} DA</span>
                            )}
                        </div>

                        {/* Quick Order Form (COD) */}
                        <div className="mb-8">
                            <QuickOrderForm
                                productId={product.id}
                                productTitle={product.title}
                                price={product.price}
                                productImage={mainImage}
                            />
                        </div>


                    </div>
                </div>

                {/* Tabs */}
                <div className="mb-12 lg:mb-16">
                    <div className="flex border-b border-gray-200 mb-6 lg:mb-8 overflow-x-auto no-scrollbar -mx-4 px-4 md:mx-0 md:px-0">
                        <button
                            className={`px-6 md:px-8 py-3 md:py-4 font-bold uppercase border-b-2 transition-colors whitespace-nowrap text-sm md:text-base ${activeTab === 'description' ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-black'}`}
                            onClick={() => setActiveTab('description')}
                        >
                            Description
                        </button>
                        <button
                            className={`px-6 md:px-8 py-3 md:py-4 font-bold uppercase border-b-2 transition-colors whitespace-nowrap text-sm md:text-base ${activeTab === 'specs' ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-black'}`}
                            onClick={() => setActiveTab('specs')}
                        >
                            Specifications
                        </button>

                    </div>

                    <div className="bg-gray-50 p-6 md:p-8 rounded-lg border border-gray-100 text-sm md:text-base">
                        {activeTab === 'description' && (
                            <div className="prose max-w-none">
                                <p>{product.description}</p>
                            </div>
                        )}
                        {/* Mock specs / reviews for simplicity or fetch later */}
                        {activeTab === 'specs' && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="flex justify-between border-b border-gray-200 py-2">
                                    <span className="font-bold">Brand</span>
                                    <span>{product.brand}</span>
                                </div>
                            </div>
                        )}

                    </div>
                </div>

                {/* Related Products */}
                <h2 className="text-2xl font-bold uppercase mb-8 relative inline-block">
                    Related Products
                    <span className="absolute -bottom-2 left-0 w-full h-1 bg-primary"></span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {relatedProducts.length > 0 ? (
                        relatedProducts.map((p) => (
                            <ProductCard
                                key={p.id}
                                id={p.id}
                                title={p.title}
                                price={p.price}
                                oldPrice={p.oldPrice || undefined}
                                image={p.image}
                                category={p.category}
                                subcategory={p.subcategory || ""}
                                brand={p.brand}
                                images={p.images}
                            />
                        ))
                    ) : (
                        <p className="text-gray-500">No related products found.</p>
                    )}
                </div>
            </div>
        </div>
    );
}
