import { Suspense } from 'react';
import ShopClient from '@/components/ShopClient';
import { getProducts, getBrands } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function ShopPage() {
    const { products } = await getProducts();
    const brands = await getBrands();

    return (
        <Suspense fallback={<div className="p-8 text-center">Loading shop...</div>}>
            <ShopClient initialProducts={products} brands={brands} />
        </Suspense>
    );
}
