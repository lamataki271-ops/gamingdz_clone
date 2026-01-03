import { NextResponse, NextRequest } from 'next/server';
import { prisma } from '@/lib/db';

// Placeholder for authentication logic
// In a real application, this would involve checking session, tokens, etc.
async function isAuthenticated(): Promise<boolean> {
    // For demonstration, always return true. Implement actual auth here.
    return true;
}

// Helper function to map product data for consistent output
function mapProduct(p: any) {
    return {
        ...p,
        id: p.id.toString(), // Convert BigInt to string
        status: p.stock === 0 ? 'Out of Stock' : p.stock < 5 ? 'Low Stock' : 'In Stock'
    };
}

// GET: Fetch inventory with pagination and search
export async function GET(req: NextRequest) {
    if (!await isAuthenticated()) {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const lowStock = searchParams.get('lowStock') === 'true';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const search = searchParams.get('search') || '';

    const skip = (page - 1) * limit;

    try {
        const where: any = {};

        if (lowStock) {
            where.stock = { lt: 5 };
        }

        if (search) {
            where.OR = [
                { title: { contains: search, mode: 'insensitive' } }, // Case-insensitive search
                { category: { contains: search, mode: 'insensitive' } },
                { brand: { contains: search, mode: 'insensitive' } }
            ];
        }

        const [products, total] = await Promise.all([
            prisma.product.findMany({
                where,
                skip,
                take: limit,
                orderBy: { title: 'asc' },
                select: {
                    id: true,
                    title: true,
                    price: true,
                    oldPrice: true,
                    image: true,
                    category: true,
                    subcategory: true,
                    brand: true,
                    stock: true
                }
            }),
            prisma.product.count({ where })
        ]);

        return NextResponse.json({
            products: products.map(mapProduct),
            pagination: {
                total,
                pages: Math.ceil(total / limit),
                page,
                limit
            }
        });
    } catch (error) {
        console.error('Error fetching inventory:', error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}

// Update stock quantity
export async function PUT(request: Request) {
    try {
        const { id, stock } = await request.json();

        if (!id || stock === undefined || stock < 0) {
            return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
        }

        const data = await prisma.product.update({
            where: { id: BigInt(id) },
            data: { stock: Number(stock) }
        });

        return NextResponse.json({
            success: true,
            stock: data.stock,
            status: data.stock === 0 ? 'Out of Stock' : data.stock < 5 ? 'Low Stock' : 'In Stock'
        });
    } catch (error) {
        console.error("Inventory update error:", error);
        return NextResponse.json({ error: 'Failed to update stock' }, { status: 500 });
    }
}
