'use client';

import { useWishlist } from '@/context/WishlistContext';
import ProductCard from '@/components/ProductCard';
import { Heart, ShoppingBag } from 'lucide-react';
import Link from 'next/link';

export default function WishlistPage() {
    const { wishlist } = useWishlist();

    return (
        <div className="min-h-screen bg-gray-50 py-12">
            <div className="container mx-auto px-4">
                <div className="flex items-center gap-3 mb-8">
                    <Heart className="text-primary fill-current" size={32} />
                    <h1 className="text-3xl font-black uppercase text-gray-900">My Wishlist</h1>
                    <span className="bg-gray-200 text-gray-600 font-bold px-3 py-1 rounded-full text-sm">
                        {wishlist.length}
                    </span>
                </div>

                {wishlist.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {wishlist.map((product) => (
                            <ProductCard
                                key={product.id}
                                id={Number(product.id)}
                                title={product.title}
                                price={product.price}
                                oldPrice={product.oldPrice || undefined}
                                image={product.image}
                                category={product.category}
                                subcategory={product.subcategory}
                                brand={product.brand}
                                stock={product.stock}
                                images={product.images}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 shadow-sm flex flex-col items-center">
                        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                            <Heart size={40} className="text-gray-300" />
                        </div>
                        <h2 className="text-xl font-bold text-gray-900 mb-2">Your wishlist is empty</h2>
                        <p className="text-gray-500 mb-8 max-w-md">
                            Browse our store and click the heart icon to save items you want to buy later.
                        </p>
                        <Link
                            href="/shop"
                            className="bg-primary text-white font-bold py-3 px-8 rounded-xl hover:bg-red-700 transition-colors shadow-lg shadow-primary/30 flex items-center gap-2"
                        >
                            <ShoppingBag size={20} />
                            Start Shopping
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}
