import { NextResponse, NextRequest } from 'next/server';
import { prisma, createNotification } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function GET(req: NextRequest) {
    const user = await getCurrentUser();

    // Allow admin to fetch all, users to fetch their own (middleware handles auth usually, but double check)
    // For admin panel usage:
    if (!user || user.role !== 'admin') {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || '';

    const skip = (page - 1) * limit;

    try {
        const where: any = {};

        if (status && status !== 'all') {
            where.status = status;
        }

        if (search) {
            where.OR = [
                { id: { contains: search } },
                { customerName: { contains: search } },
                { customerEmail: { contains: search } },
                { trackingNumber: { contains: search } }
            ];
        }

        const [orders, total] = await Promise.all([
            prisma.order.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    user: { select: { name: true, email: true } },
                    _count: { select: { items: true } }
                }
            }),
            prisma.order.count({ where })
        ]);

        return NextResponse.json({
            orders,
            pagination: {
                total,
                pages: Math.ceil(total / limit),
                page,
                limit
            }
        });
    } catch (error) {
        console.error('Error fetching orders:', error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}

export async function DELETE(req: NextRequest) {
    const user = await getCurrentUser();

    if (!user || user.role !== 'admin') {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    try {
        const body = await req.json();
        const { ids } = body;

        if (!ids || !Array.isArray(ids) || ids.length === 0) {
            return new NextResponse("Invalid IDs", { status: 400 });
        }

        // Use transaction to ensure data integrity
        await prisma.$transaction([
            // Delete OrderItems first (if cascade isn't set up, but safer to be explicit)
            prisma.orderItem.deleteMany({
                where: {
                    orderId: {
                        in: ids
                    }
                }
            }),
            // Delete Orders
            prisma.order.deleteMany({
                where: {
                    id: {
                        in: ids
                    }
                }
            })
        ]);

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting orders:', error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}
