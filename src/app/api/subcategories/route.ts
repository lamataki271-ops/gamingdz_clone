
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function POST(req: Request) {
    try {
        const { name, categoryName } = await req.json();
        if (!name || !categoryName) return NextResponse.json({ error: 'Name and Category required' }, { status: 400 });

        const category = await prisma.category.findFirst({ where: { name: categoryName } });
        if (!category) return NextResponse.json({ error: 'Category not found' }, { status: 404 });

        const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        const subcategory = await prisma.subcategory.create({
            data: {
                name,
                slug,
                categoryId: category.id
            }
        });
        return NextResponse.json(subcategory);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to create subcategory' }, { status: 500 });
    }
}

export async function DELETE(req: Request) {
    const { searchParams } = new URL(req.url);
    const name = searchParams.get('name');

    if (!name) return NextResponse.json({ error: 'Name required' }, { status: 400 });

    try {
        // Find distinct subcategory by name (might conflict if multiple cats have same subcat name, but simple logic for now)
        // Ideally we pass ID, but frontend uses names currently.
        // We will assume unique subcategory names or try to find one.
        // Actually, let's delete by name.
        const sub = await prisma.subcategory.findFirst({ where: { name } });
        if (sub) {
            await prisma.subcategory.delete({ where: { id: sub.id } });
        }
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to delete subcategory' }, { status: 500 });
    }
}
