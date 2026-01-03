
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
    const brands = await prisma.brand.findMany({ orderBy: { name: 'asc' } });
    return NextResponse.json(brands.map(b => b.name));
}

export async function POST(req: Request) {
    try {
        const { name } = await req.json();
        if (!name) return NextResponse.json({ error: 'Name required' }, { status: 400 });

        const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        const brand = await prisma.brand.create({
            data: { name, slug }
        });
        return NextResponse.json(brand);
    } catch (error) {
        return NextResponse.json({ error: 'Brand already exists' }, { status: 400 });
    }
}

export async function DELETE(req: Request) {
    const { searchParams } = new URL(req.url);
    const name = searchParams.get('name');

    if (!name) return NextResponse.json({ error: 'Name required' }, { status: 400 });

    try {
        await prisma.brand.delete({ where: { name } });
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to delete brand' }, { status: 500 });
    }
}

export async function PUT() {
    try {
        // 1. Get all brands from Products
        const productBrands = await prisma.product.findMany({
            select: { brand: true },
            distinct: ['brand']
        });

        // 2. Get existing collection brands
        const existingBrands = await prisma.brand.findMany({
            select: { name: true }
        });
        const existingSet = new Set(existingBrands.map(b => b.name.toLowerCase()));

        // 3. Find missing
        const missing = productBrands
            .map(p => p.brand)
            .filter(brandName => !existingSet.has(brandName.toLowerCase()));

        // 4. Create missing
        let createdCount = 0;
        for (const brandName of missing) {
            const slug = brandName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
            try {
                await prisma.brand.create({
                    data: { name: brandName, slug }
                });
                createdCount++;
            } catch (e) {
                // Ignore duplicates if race condition
            }
        }

        return NextResponse.json({ success: true, added: createdCount });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to sync brands' }, { status: 500 });
    }
}
