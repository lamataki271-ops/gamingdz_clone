import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
    try {
        const categories = await prisma.category.findMany({
            include: {
                subcategories: true
            }
        });

        const formatted = categories.map(cat => ({
            name: cat.name,
            subcategories: cat.subcategories.map(sub => sub.name)
        }));

        return NextResponse.json(formatted);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch categories' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const { name } = await req.json();
        if (!name) return NextResponse.json({ error: 'Name required' }, { status: 400 });

        const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        const category = await prisma.category.create({
            data: { name, slug }
        });
        return NextResponse.json(category);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to create category' }, { status: 500 });
    }
}

export async function DELETE(req: Request) {
    const { searchParams } = new URL(req.url);
    const name = searchParams.get('name');

    if (!name) return NextResponse.json({ error: 'Name required' }, { status: 400 });

    try {
        const category = await prisma.category.findFirst({ where: { name } });
        if (!category) return NextResponse.json({ error: 'Category not found' }, { status: 404 });

        // Delete subcategories first (manual cascade if not set in prisma, but prisma handles relations inside schema usually, 
        // however current schema doesn't have onDelete: Cascade. So we delete subcategories manually to be safe)
        await prisma.subcategory.deleteMany({ where: { categoryId: category.id } });
        await prisma.category.delete({ where: { id: category.id } });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Failed to delete category' }, { status: 500 });
    }
}
