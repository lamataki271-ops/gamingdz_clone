'use client';

import { Trash2, ArrowRight, ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';

export default function CartPage() {
    const { cart, updateQuantity, removeFromCart, clearCart, cartTotal } = useCart();

    const shipping = 0; // Free shipping
    const total = cartTotal + shipping;

    if (cart.length === 0) {
        return (
            <div className="bg-gray-50 min-h-[60vh] flex flex-col items-center justify-center py-12">
                <div className="bg-white p-8 rounded-2xl shadow-sm text-center max-w-md w-full">
                    <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-400">
                        <ShoppingBag size={40} />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">Your Cart is Empty</h1>
                    <p className="text-gray-500 mb-8">Looks like you haven't added anything to your cart yet.</p>
                    <Link
                        href="/shop"
                        className="inline-flex items-center justify-center gap-2 bg-primary text-white font-bold py-3 px-8 rounded-lg hover:bg-red-700 transition-colors uppercase w-full"
                    >
                        Start Shopping <ArrowRight size={20} />
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-gray-50 py-12 min-h-screen">
            <div className="container mx-auto px-4">
                <h1 className="text-3xl font-bold mb-8">Shopping Cart ({cart.length} items)</h1>

                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Cart Items */}
                    <div className="flex-1 bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
                        <div className="hidden md:grid grid-cols-12 gap-4 p-4 bg-gray-50 font-bold text-sm text-gray-600 border-b border-gray-200 uppercase tracking-wider">
                            <div className="col-span-6">Product</div>
                            <div className="col-span-2 text-center">Price</div>
                            <div className="col-span-2 text-center">Quantity</div>
                            <div className="col-span-2 text-center">Total</div>
                        </div>

                        <div className="divide-y divide-gray-200">
                            {cart.map((item) => (
                                <div key={item.id} className="p-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center group hover:bg-gray-50/50 transition-colors">
                                    <div className="col-span-6 flex items-center gap-4">
                                        <div className="w-20 h-20 border border-gray-200 rounded bg-white p-2 shrink-0">
                                            <img src={item.image} alt={item.title} className="w-full h-full object-contain" />
                                        </div>
                                        <div className="min-w-0">
                                            <Link href={`/product/${item.id}`} className="font-bold text-sm md:text-base text-gray-800 hover:text-primary transition-colors line-clamp-2">
                                                {item.title}
                                            </Link>
                                            <div className="text-xs text-gray-500 mt-1">{item.category}</div>
                                            <button
                                                onClick={() => removeFromCart(item.id)}
                                                className="text-red-500 text-xs flex items-center gap-1 mt-2 hover:underline font-medium"
                                            >
                                                <Trash2 size={12} /> Remove
                                            </button>
                                        </div>
                                    </div>
                                    <div className="col-span-2 text-center font-bold text-gray-600">
                                        {item.price.toLocaleString()} DA
                                    </div>
                                    <div className="col-span-2 flex justify-center">
                                        <div className="flex items-center border border-gray-300 rounded-lg bg-white overflow-hidden">
                                            <button
                                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                className="px-3 py-1 hover:bg-gray-100 transition-colors disabled:opacity-50"
                                                disabled={item.quantity <= 1}
                                            >
                                                -
                                            </button>
                                            <input
                                                type="text"
                                                value={item.quantity}
                                                readOnly
                                                className="w-10 text-center text-sm focus:outline-none bg-transparent font-medium"
                                            />
                                            <button
                                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                className="px-3 py-1 hover:bg-gray-100 transition-colors"
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>
                                    <div className="col-span-2 text-center font-bold text-primary">
                                        {(item.price * item.quantity).toLocaleString()} DA
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="p-4 bg-gray-50 border-t border-gray-200 flex flex-wrap gap-4 justify-between items-center">
                            <Link href="/shop" className="text-gray-600 hover:text-primary transition-colors text-sm font-bold flex items-center gap-2">
                                ← Continue Shopping
                            </Link>
                            <button
                                onClick={clearCart}
                                className="text-red-500 hover:text-red-700 text-sm font-bold flex items-center gap-1 px-3 py-1.5 rounded hover:bg-red-50 transition-colors"
                            >
                                <Trash2 size={16} /> Clear Cart
                            </button>
                        </div>
                    </div>

                    {/* Summary */}
                    <div className="lg:w-96 shrink-0">
                        <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm sticky top-24">
                            <h2 className="text-xl font-bold mb-6 text-gray-800 border-b border-gray-100 pb-4">Cart Totals</h2>

                            <div className="space-y-4 mb-8 text-sm">
                                <div className="flex justify-between py-2 border-b border-gray-100">
                                    <span className="text-gray-600">Subtotal</span>
                                    <span className="font-bold text-gray-900">{cartTotal.toLocaleString()} DA</span>
                                </div>
                                <div className="flex justify-between py-2 border-b border-gray-100">
                                    <span className="text-gray-600">Shipping</span>
                                    <span className="font-bold text-green-600">Free</span>
                                </div>
                                <div className="flex justify-between py-2 text-lg font-bold">
                                    <span>Total</span>
                                    <span className="text-primary">{total.toLocaleString()} DA</span>
                                </div>
                            </div>

                            <Link
                                href="/checkout"
                                className="w-full bg-primary text-white font-bold py-4 rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center gap-2 uppercase shadow-lg shadow-red-500/20"
                            >
                                Proceed to Checkout <ArrowRight size={20} />
                            </Link>

                            <div className="mt-6 text-xs text-center text-gray-500">
                                <p>Secure Checkout - SSL Encrypted</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
