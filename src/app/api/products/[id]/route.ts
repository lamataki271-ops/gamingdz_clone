import { NextResponse } from 'next/server';
import { prisma, Product } from '@/lib/db';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    // Use Raw SQL to get all columns including 'images' which is missing from stale client
    const products = await prisma.$queryRaw<any[]>`SELECT * FROM Product WHERE id = ${BigInt(id)} LIMIT 1`;
    const product = products[0];

    if (!product) {
        return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    return NextResponse.json({
        ...product,
        id: Number(product.id),
        // Handle SQLite boolean/int conversions if necessary, but mainly parse images
        images: product.images ? JSON.parse(product.images) : []
    });
}

export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await request.json();

        const updated = await prisma.product.update({
            where: { id: BigInt(id) },
            data: {
                title: body.title,
                price: body.price,
                oldPrice: body.oldPrice,
                image: body.image,
                category: body.category,
                subcategory: body.subcategory,
                brand: body.brand
            }
        });

        // Update images and description using Raw SQL to bypass stale Prisma Client
        const imagesJson = JSON.stringify(body.images || []);
        // Escape content or use parametrized query to prevent issues, though default is safe with prepared statements
        await prisma.$executeRaw`
            UPDATE Product 
            SET images = ${imagesJson}, 
                description = ${body.description || ''} 
            WHERE id = ${BigInt(id)}`;

        return NextResponse.json({
            ...updated,
            id: Number(updated.id),
            images: body.images || [],
            description: body.description || ''
        });
    } catch (error) {
        console.error('Update Product Error:', error);
        return NextResponse.json({ error: 'Failed to update product' }, { status: 500 });
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        await prisma.product.delete({
            where: { id: BigInt(id) }
        });

        return NextResponse.json({ message: 'Product deleted' });
    } catch (e) {
        return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }
}

export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await request.json();

        // Use Raw SQL for isFeatured to avoid Prisma Client compatibility issues during dev
        if (typeof body.isFeatured !== 'undefined') {
            await prisma.$executeRaw`
                UPDATE Product 
                SET isFeatured = ${body.isFeatured} 
                WHERE id = ${BigInt(id)}
            `;
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Patch Product Error:', error);
        return NextResponse.json({ error: 'Failed to update product' }, { status: 500 });
    }
}
