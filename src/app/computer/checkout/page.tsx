import { Suspense } from 'react';
import { getProductsByIds } from '@/lib/db';
import CheckoutForm from '@/components/CheckoutForm';
import Link from 'next/link';
import { ArrowLeft, ShoppingCart, Cpu } from 'lucide-react';
import CheckoutItemImage from '@/components/CheckoutItemImage';

export const dynamic = 'force-dynamic';

interface PageProps {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

import BuildSummary from '@/components/BuildSummary';

// ... (existing imports, keep dynamic export)

export default async function ComputerCheckoutPage(props: PageProps) {
    const searchParams = await props.searchParams;
    const pIds = typeof searchParams.p === 'string' ? searchParams.p : '';
    const ids = pIds.split(',').map(id => parseInt(id)).filter(id => !isNaN(id));

    const products = await getProductsByIds(ids);
    const total = products.reduce((sum, p) => sum + p.price, 0);

    return (
        <div className="bg-gray-50 min-h-screen py-8 lg:py-12">
            <div className="container mx-auto px-4 max-w-6xl">
                {/* Header */}
                <div className="mb-6 lg:mb-8 flex items-center justify-between">
                    <Link
                        href="/computer"
                        className="flex items-center gap-2 text-gray-500 hover:text-primary transition-colors font-medium text-sm lg:text-base"
                    >
                        <ArrowLeft size={20} />
                        Back to Builder
                    </Link>
                    <h1 className="text-xl lg:text-2xl font-bold uppercase tracking-tight">Checkout</h1>
                </div>

                <div className="flex flex-col lg:flex-row gap-8 items-start">
                    {/* Summary (Mobile: Top/Collapsible, Desktop: Right/Sticky) */}
                    <div className="w-full lg:w-1/3 order-1 lg:order-2">
                        <BuildSummary products={products} total={total} />
                    </div>

                    {/* Checkout Form (Main Content) */}
                    <div className="flex-1 w-full order-2 lg:order-1">
                        <Suspense fallback={<div className="h-96 bg-white rounded-xl animate-pulse" />}>
                            <CheckoutForm productIds={ids} totalAmount={total} />
                        </Suspense>
                    </div>
                </div>
            </div>
        </div>
    );
}
