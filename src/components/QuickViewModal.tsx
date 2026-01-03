'use client';

import { useQuickView } from '@/context/QuickViewContext';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { X, Check, ShoppingCart, Heart } from 'lucide-react';
import Link from 'next/link';

export default function QuickViewModal() {
    const { product, isOpen, closeQuickView } = useQuickView();
    const { addToCart } = useCart();
    const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();

    if (!isOpen || !product) return null;

    const inWishlist = isInWishlist(product.id);

    const handleBackdropClick = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) {
            closeQuickView();
        }
    };

    const handleWishlistClick = () => {
        if (inWishlist) {
            removeFromWishlist(product.id);
        } else {
            addToWishlist(product);
        }
    };

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={handleBackdropClick}
        >
            <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col md:flex-row max-h-[90vh]">

                {/* Image Section */}
                <div className="w-full md:w-1/2 p-8 bg-gray-50 flex items-center justify-center relative">
                    <img
                        src={product.image}
                        alt={product.title}
                        className="max-h-[300px] md:max-h-[400px] w-auto object-contain mix-blend-multiply"
                    />
                    {product.stock > 0 && (
                        <div className="absolute top-4 left-4 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm">
                            IN STOCK
                        </div>
                    )}
                </div>

                {/* Details Section */}
                <div className="w-full md:w-1/2 p-6 md:p-8 flex flex-col overflow-y-auto bg-white">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <p className="text-sm text-gray-500 uppercase font-bold tracking-wide mb-1">{product.category}</p>
                            <h2 className="text-2xl font-black text-gray-900 leading-tight">{product.title}</h2>
                        </div>
                        <button
                            onClick={closeQuickView}
                            className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500"
                        >
                            <X size={24} />
                        </button>
                    </div>

                    <div className="flex items-baseline gap-3 mb-6">
                        <span className="text-3xl font-black text-primary">{product.price.toLocaleString()} DA</span>
                        {product.oldPrice && (
                            <span className="text-lg text-gray-400 line-through font-medium">{product.oldPrice.toLocaleString()} DA</span>
                        )}
                    </div>

                    <div className="prose prose-sm text-gray-600 mb-8 max-w-none">
                        <p className="line-clamp-4">{product.description || 'No description available for this product.'}</p>
                    </div>

                    <div className="mt-auto space-y-4">
                        <div className="flex gap-4">
                            <button
                                onClick={() => {
                                    addToCart(product);
                                    closeQuickView();
                                }}
                                className="flex-1 bg-primary text-white font-bold py-3.5 px-6 rounded-xl hover:bg-red-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20 hover:shadow-xl hover:translate-y-[-2px] active:translate-y-0"
                            >
                                <ShoppingCart size={20} />
                                Add to Cart
                            </button>
                            <button
                                onClick={handleWishlistClick}
                                className={`w-14 h-14 rounded-xl border-2 flex items-center justify-center transition-all ${inWishlist
                                        ? 'bg-red-50 border-red-200 text-primary'
                                        : 'border-gray-200 text-gray-400 hover:border-gray-300 hover:bg-gray-50'
                                    }`}
                                title={inWishlist ? "Remove from Wishlist" : "Add to Wishlist"}
                            >
                                <Heart size={24} className={inWishlist ? "fill-current" : ""} />
                            </button>
                        </div>

                        <Link
                            href={`/product/${product.id}`}
                            onClick={closeQuickView}
                            className="block w-full text-center py-3 text-gray-500 font-bold hover:text-primary transition-colors text-sm"
                        >
                            View Full Details
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
