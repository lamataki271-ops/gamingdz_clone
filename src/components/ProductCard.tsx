'use client';

import Link from 'next/link';
import { ShoppingCart, Heart, Eye, ImageOff } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { useWishlist } from '@/context/WishlistContext';
import { useQuickView } from '@/context/QuickViewContext';

import { useRouter } from "next/navigation";

interface ProductCardProps {
    id: number;
    title: string;
    price: number;
    oldPrice?: number;
    image: string;
    category: string;
    subcategory: string;
    brand: string;
    stock?: number;
    images?: string[];
}

export default function ProductCard({ id, title, price, oldPrice, image, category, subcategory, brand, stock = 0, images = [] }: ProductCardProps) {
    const [imgError, setImgError] = useState(false);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [isHovered, setIsHovered] = useState(false);
    const [isTouching, setIsTouching] = useState(false);

    // Contexts
    const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
    const { openQuickView } = useQuickView();

    const inWishlist = isInWishlist(id);

    // Combine main image with additional images for the gallery
    const allImages = [image, ...(images || [])].filter((img, index, self) => self.indexOf(img) === index);
    const currentImage = allImages[currentImageIndex];

    // Touch State for Swipe & Auto-Play
    const [touchStart, setTouchStart] = useState<number | null>(null);
    const [touchEnd, setTouchEnd] = useState<number | null>(null);
    const [isLongPress, setIsLongPress] = useState(false);
    const minSwipeDistance = 50;
    const touchTimer = useRef<NodeJS.Timeout | null>(null);

    // Mobile Action State (Intersection based)
    const [isMobileActive, setIsMobileActive] = useState(false);
    const cardRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (typeof window === 'undefined') return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                // Check if device is likely mobile (small screen)
                if (window.innerWidth < 768) {
                    setIsMobileActive(entry.isIntersecting);
                }
            },
            { threshold: 0.6 } // Show when 60% visible
        );

        if (cardRef.current) {
            observer.observe(cardRef.current);
        }

        return () => observer.disconnect();
    }, []);

    const onTouchStart = (e: React.TouchEvent) => {
        setIsTouching(true);
        setTouchEnd(null);
        setTouchStart(e.targetTouches[0].clientX);
        setIsLongPress(false);

        // Start long-press timer (only for click prevention, no auto-switch)
        touchTimer.current = setTimeout(() => {
            setIsLongPress(true);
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

    const router = useRouter();

    const handleWishlistClick = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (inWishlist) {
            removeFromWishlist(id);
        } else {
            addToWishlist({ id, title, price, oldPrice, image, category, subcategory, brand, stock, images, description: '' });
        }
    };

    const handleQuickViewClick = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        router.push(`/product/${id}`);
    };

    // Auto-switch on Hover only (disabled on mobile)
    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (isHovered && allImages.length > 1) {
            interval = setInterval(() => {
                nextImage();
            }, 2000); // Switch every 2s
        }
        return () => clearInterval(interval);
    }, [isHovered, allImages.length]);

    // Intercept click if it was a long press / swipe interaction
    const handleImageClick = (e: React.MouseEvent) => {
        if (isLongPress) {
            e.preventDefault();
            e.stopPropagation();
        }
    };

    // Determine visibility
    const showActions = isHovered || isMobileActive;

    return (
        <div
            ref={cardRef}
            className="group bg-white border border-gray-100 hover:shadow-xl transition-shadow duration-300 relative overflow-hidden"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {/* Image */}
            <div
                className="relative h-64 w-full bg-white flex items-center justify-center touch-pan-y"
                onTouchStart={onTouchStart}
                onTouchMove={onTouchMove}
                onTouchEnd={onTouchEnd}
                onClick={handleImageClick}
            >
                <Link href={`/product/${id}`} className="block w-full h-full flex items-center justify-center">
                    {!imgError ? (
                        <img
                            key={currentImage} // Key change triggers animation
                            src={currentImage}
                            alt={title}
                            className="max-h-full max-w-full object-contain mx-auto mix-blend-multiply animate-fadeSlideIn"
                            onError={() => setImgError(true)}
                        />
                    ) : (
                        <div className="flex flex-col items-center justify-center text-gray-400">
                            <ImageOff size={48} className="mb-2 opacity-50" />
                            <span className="text-xs">No Image</span>
                        </div>
                    )}
                </Link>

                {/* Navigation Arrows (Always visible on mobile, visible on hover desk) */}
                {allImages.length > 1 && (
                    <>
                        <button
                            onClick={(e) => { e.preventDefault(); prevImage(); }}
                            className={`absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/90 hover:bg-white rounded-full shadow-md hidden md:flex items-center justify-center text-gray-700 hover:text-primary transition-colors z-10 ${!isHovered ? 'md:opacity-0' : 'md:opacity-100'} transition-opacity duration-200`}
                        >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
                        </button>
                        <button
                            onClick={(e) => { e.preventDefault(); nextImage(); }}
                            className={`absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/90 hover:bg-white rounded-full shadow-md hidden md:flex items-center justify-center text-gray-700 hover:text-primary transition-colors z-10 ${!isHovered ? 'md:opacity-0' : 'md:opacity-100'} transition-opacity duration-200`}
                        >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>
                        </button>

                        {/* Dots Indicator */}
                        <div className={`absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1 z-10 ${!isHovered ? 'md:opacity-0' : 'md:opacity-100'} transition-opacity duration-200`}>
                            {allImages.map((_, idx) => (
                                <div
                                    key={idx}
                                    className={`w-1.5 h-1.5 rounded-full transition-colors ${idx === currentImageIndex ? 'bg-primary' : 'bg-gray-300'}`}
                                />
                            ))}
                        </div>
                    </>
                )}

                {/* Hover Actions */}
                <div className={`absolute top-4 right-4 flex flex-col gap-2 transition-transform duration-300 bg-white/0 z-20 ${showActions ? 'translate-x-0' : 'translate-x-12'}`}> {/* Remove bg to avoid blocking image */}
                    <button
                        onClick={handleWishlistClick}
                        className={`w-10 h-10 rounded-full shadow flex items-center justify-center transition-colors ${inWishlist ? 'bg-red-50 text-primary' : 'bg-white text-gray-500 hover:bg-primary hover:text-white'}`}
                        title={inWishlist ? "Remove from Wishlist" : "Add to Wishlist"}
                    >
                        <Heart size={18} className={inWishlist ? "fill-current" : ""} />
                    </button>
                    <button
                        onClick={handleQuickViewClick}
                        className="w-10 h-10 bg-white rounded-full shadow flex items-center justify-center text-gray-500 hover:bg-primary hover:text-white transition-colors"
                        title="View Details"
                    >
                        <Eye size={18} />
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="p-4">
                <p className="text-xs text-gray-500 mb-1 uppercase">{category}</p>
                <h3 className="font-bold text-sm mb-2 line-clamp-2 h-10">
                    <Link href={`/product/${id}`} className="hover:text-primary transition-colors">
                        {title}
                    </Link>
                </h3>

                <div className="flex items-center gap-2 mb-4">
                    <span className="text-primary font-bold text-lg">{price.toFixed(2)} DA</span>
                    {oldPrice && (
                        <span className="text-gray-400 text-sm line-through">{oldPrice.toFixed(2)} DA</span>
                    )}
                </div>

                <div className="mt-2 pt-3 border-t border-gray-100 flex items-center justify-between">
                    <span className="text-xs text-gray-400 font-medium">Availability:</span>
                    <div className="flex items-center gap-1.5">
                        <div className={`w-2 h-2 rounded-full ${stock > 0 ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
                        <span className={`text-xs font-bold uppercase tracking-wide ${stock > 0 ? 'text-green-600' : 'text-red-500'}`}>
                            {stock > 0 ? 'In Stock' : 'Out of Stock'}
                        </span>
                    </div>
                </div>


            </div>
        </div>
    );
}
