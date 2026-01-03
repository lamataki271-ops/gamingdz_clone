'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, ShoppingCart, Cpu } from 'lucide-react';
import CheckoutItemImage from './CheckoutItemImage';
import { Product } from '@/lib/db';

interface BuildSummaryProps {
    products: Product[];
    total: number;
}

export default function BuildSummary({ products, total }: BuildSummaryProps) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="w-full">
            {/* Mobile Toggle Header */}
            <button
                className="lg:hidden w-full bg-white border border-gray-200 rounded-lg p-4 flex justify-between items-center mb-6 shadow-sm"
                onClick={() => setIsOpen(!isOpen)}
            >
                <div className="flex items-center gap-2 text-primary font-bold">
                    <ShoppingCart size={20} />
                    <span className="text-sm">{isOpen ? 'Hide' : 'Show'} Order Summary</span>
                    {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </div>
                <span className="font-black text-gray-900">{total.toLocaleString()} DA</span>
            </button>

            {/* Content Container */}
            <div className={`
                bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden 
                ${isOpen ? 'block' : 'hidden'} lg:block
                lg:sticky lg:top-8 animate-in slide-in-from-top-2 duration-200
            `}>
                <div className="bg-gray-900 text-white p-6">
                    <h2 className="font-bold text-lg flex items-center gap-2">
                        <Cpu size={20} className="text-primary" />
                        Your Build
                    </h2>
                    <p className="text-gray-400 text-sm mt-1">{products.length} components selected</p>
                </div>

                <div className="divide-y divide-gray-100 max-h-[60vh] overflow-y-auto">
                    {products.map(product => (
                        <div key={product.id} className="p-4 flex gap-4 hover:bg-gray-50 transition-colors group">
                            <div className="w-16 h-16 bg-white rounded-lg border border-gray-100 flex items-center justify-center p-1 shrink-0 overflow-hidden relative">
                                <CheckoutItemImage src={product.image} alt={product.title} />
                            </div>
                            <div className="flex-1 min-w-0 flex flex-col justify-center">
                                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-0.5">{product.subcategory?.split(' ')[0] || 'Component'}</p>
                                <h3 className="text-sm font-bold text-gray-800 line-clamp-2 leading-snug group-hover:text-primary transition-colors">{product.title}</h3>
                                <p className="text-primary font-black mt-1 text-sm">{product.price.toLocaleString()} DA</p>
                            </div>
                        </div>
                    ))}

                    {products.length === 0 && (
                        <div className="p-8 text-center text-gray-500 italic">
                            No components found. Please go back and build your computer.
                        </div>
                    )}
                </div>

                <div className="p-6 bg-gray-50 border-t border-gray-200">
                    <div className="flex justify-between items-center text-xl font-bold">
                        <span>Total</span>
                        <span className="text-primary">{total.toLocaleString()} DA</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
