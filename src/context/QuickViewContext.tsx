'use client';

import { createContext, useContext, useState, ReactNode } from 'react';
import { Product } from '@/lib/db';

interface QuickViewContextType {
    product: Product | null;
    isOpen: boolean;
    openQuickView: (product: Product) => void;
    closeQuickView: () => void;
}

const QuickViewContext = createContext<QuickViewContextType | undefined>(undefined);

export function QuickViewProvider({ children }: { children: ReactNode }) {
    const [product, setProduct] = useState<Product | null>(null);
    const [isOpen, setIsOpen] = useState(false);

    const openQuickView = (product: Product) => {
        setProduct(product);
        setIsOpen(true);
    };

    const closeQuickView = () => {
        setIsOpen(false);
        setProduct(null);
    };

    return (
        <QuickViewContext.Provider value={{ product, isOpen, openQuickView, closeQuickView }}>
            {children}
        </QuickViewContext.Provider>
    );
}

export function useQuickView() {
    const context = useContext(QuickViewContext);
    if (context === undefined) {
        throw new Error('useQuickView must be used within a QuickViewProvider');
    }
    return context;
}
