import { NextResponse } from 'next/server';
import { prisma, createNotification } from '@/lib/db';


export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { name, phone, wilaya, commune, items, total, paymentMethod } = body;

        // Basic Validation
        if (!name || !phone || !wilaya || !items || items.length === 0) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // Create Order without User (Guest)
        const order = await prisma.order.create({
            data: {
                // userId is optional now, so we skip it for guests
                total: parseFloat(total),
                status: 'pending',
                paymentMethod: paymentMethod || 'cod',
                paymentStatus: 'pending',
                // shippingType: body.deliveryType || 'home', // Removed to avoid Prisma Client mismatch (locking issue)
                customerName: name,
                customerEmail: `guest_${phone}@gamingdz.com`, // Required field but just a string now
                customerPhone: phone,
                customerAddress: `${commune}, ${wilaya}`,
                customerCity: wilaya,
                items: {
                    create: items.map((item: any) => ({
                        productId: BigInt(item.productId),
                        title: item.title,
                        quantity: item.quantity,
                        price: item.price,
                        image: item.image || ''
                    }))
                }
            }
        });

        // WORKAROUND: Update shippingType using raw SQL to bypass outdated Prisma Client (due to file locks)
        const shippingType = body.deliveryType === 'desk' ? 'desk' : 'home';
        try {
            await prisma.$executeRawUnsafe(`UPDATE "Order" SET "shippingType" = '${shippingType}' WHERE id = '${order.id}'`);
        } catch (rawError) {
            console.error('Failed to update shipping type via raw SQL:', rawError);
            // Continue execution, don't fail the whole order for this
        }

        // Trigger Notification
        await createNotification(
            'order',
            'New Order Received',
            `New order from ${name} for ${total} DA`,
            `/admin/orders/${order.id}`
        );

        return NextResponse.json({ success: true, orderId: order.id });

    } catch (error) {
        console.error('Quick order error:', error);
        return NextResponse.json({ error: 'Failed to place order' }, { status: 500 });
    }
}
