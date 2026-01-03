
import { NextResponse } from 'next/server';
import { getProducts } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        const { products } = await getProducts(1, 5);
        return NextResponse.json({
            debug: true,
            sample: products.map(p => ({
                id: p.id,
                title: p.title,
                isFeatured: p.isFeatured,
                typeOfFeatured: typeof p.isFeatured
            }))
        });
    } catch (e: any) {
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
}
