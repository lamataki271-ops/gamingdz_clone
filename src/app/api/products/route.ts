import { NextResponse } from 'next/server';
import { getProducts, getAllProductIds, addProduct, Product, prisma } from '@/lib/db';
import { ProductSchema } from '@/lib/schema';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const page = Number(searchParams.get('page')) || 1;
    const limit = Number(searchParams.get('limit')) || 1000;
    const idsOnly = searchParams.get('idsOnly') === 'true';
    const category = searchParams.get('category');
    const excludeId = searchParams.get('exclude');

    if (idsOnly) {
        const ids = await getAllProductIds();
        return NextResponse.json(ids);
    }

    // Filter by category if provided
    if (category) {
        // Use Raw SQL for consistency and performance
        // Note: SQLite uses 1/0 for booleans, validation logic same as featured products
        const products = await prisma.$queryRaw<any[]>`
            SELECT * FROM Product 
            WHERE category = ${category} 
            AND id != ${excludeId ? BigInt(excludeId) : -1}
            AND stock > 0
            ORDER BY createdAt DESC 
            LIMIT ${limit}
        `;

        return NextResponse.json({
            products: products.map(p => ({
                ...p,
                id: Number(p.id),
                oldPrice: p.oldPrice || undefined,
                stock: p.stock || 0,
                images: p.images ? JSON.parse(p.images) : [],
                description: p.description || ''
            })),
            total: products.length
        });
    }

    const search = searchParams.get('search') || '';

    const data = await getProducts(page, limit, search);
    return NextResponse.json(data);
}

export async function POST(request: Request) {
    try {
        const body = await request.json();

        const result = ProductSchema.safeParse(body);
        if (!result.success) {
            return NextResponse.json(
                { message: 'Invalid input', errors: result.error.flatten() },
                { status: 400 }
            );
        }

        const newProduct: Product = {
            id: Date.now(), // Simple ID generation
            ...result.data,
            description: result.data.description || ''
        };

        const created = await addProduct(newProduct);

        return NextResponse.json(created, { status: 201 });
    } catch (error: any) {
        console.error('Failed to create product:', error);
        return NextResponse.json({ error: 'Failed to create product', details: error.message }, { status: 500 });
    }
}

