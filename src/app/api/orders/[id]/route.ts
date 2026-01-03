import { NextResponse, NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const user = await getCurrentUser();
    if (!user || user.role !== 'admin') {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    const { id } = await params;
    console.log(`[API] Fetching order with ID: ${id} for user: ${user.email}`);

    try {
        const order = await prisma.order.findUnique({
            where: { id },
            include: {
                items: {
                    include: {
                        product: { select: { image: true } }
                    }
                },
                user: { select: { name: true, email: true, id: true } }
            }
        });

        if (!order) {
            console.log(`[API] Order ${id} not found in DB`);
            return new NextResponse("Order not found", { status: 404 });
        }

        // WORKAROUND: Fetch shippingType via raw SQL as Prisma Client is outdated
        // We need to cast the result or use any because we know the field exists in DB but not in types
        const rawOrder: any[] = await prisma.$queryRaw`SELECT "shippingType" FROM "Order" WHERE id = ${id}`;
        const realShippingType = rawOrder[0]?.shippingType || 'home';

        const serializedOrder = {
            ...order,
            shippingType: realShippingType,
            items: order.items.map((item: any) => ({
                ...item,
                productId: item.productId.toString(),
                product: item.product // Pass through the included product data
            }))
        };

        return NextResponse.json(serializedOrder);
    } catch (error) {
        return new NextResponse("Internal Error", { status: 500 });
    }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const user = await getCurrentUser();
    if (!user || user.role !== 'admin') {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const { status, paymentStatus, trackingNumber, notes, customerName, customerPhone, customerAddress, customerCity } = body;

    try {
        const updatedOrder = await prisma.order.update({
            where: { id },
            data: {
                status,
                paymentStatus,
                trackingNumber,
                notes,
                customerName,
                customerPhone,
                customerAddress,
                customerCity
            }
        });

        return NextResponse.json(updatedOrder);
    } catch (error) {
        console.error("Update error:", error);
        return new NextResponse("Failed to update order", { status: 500 });
    }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const user = await getCurrentUser();
    if (!user || user.role !== 'admin') {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    const { id } = await params;

    try {
        await prisma.order.delete({
            where: { id }
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        return new NextResponse("Failed to delete order", { status: 500 });
    }
}
