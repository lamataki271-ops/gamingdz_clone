import { NextResponse } from 'next/server';
import { prisma, createNotification } from '@/lib/db';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const {
            fullName,
            phone,
            wilayaId,
            commune,
            address,
            deliveryType,
            productIds
        } = body;

        // Basic Validation
        if (!fullName || !phone || !wilayaId || !address || !productIds || productIds.length === 0) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // 1. Fetch Products to ensure valid prices
        const products = await prisma.product.findMany({
            where: {
                id: { in: productIds.map((id: number) => id) } // BigInt handling might require conversion if passed as numbers
            }
        });

        if (products.length !== productIds.length) {
            // Some products might be missing, but we proceed with found ones or error out. 
            // ideally we proceed with found ones but let's be strict for now or just filter
        }

        // 2. Fetch Wilaya for Shipping Calculation
        const wilaya = await prisma.wilaya.findUnique({
            where: { id: parseInt(wilayaId) }
        });

        if (!wilaya) {
            return NextResponse.json({ error: 'Invalid Wilaya' }, { status: 400 });
        }

        // 3. Calculate Totals
        const productsTotal = products.reduce((sum, p) => sum + p.price, 0);

        let shippingPrice = 0;
        if (deliveryType === 'home') {
            shippingPrice = wilaya.isFreeShipping ? 0 : wilaya.shippingPrice;
        } else if (deliveryType === 'desk') {
            shippingPrice = wilaya.isDeskFreeShipping ? 0 : wilaya.deskPrice;
        }

        const total = productsTotal + shippingPrice;

        // 4. Create Order
        const order = await prisma.order.create({
            data: {
                total,
                status: 'pending',
                paymentMethod: 'cod',
                paymentStatus: 'pending',
                // shippingType: deliveryType, // Avoiding potential locking issue again, check schema
                customerName: fullName,
                customerEmail: `guest_${phone}@gamingdz.com`, // Placeholder email
                customerPhone: phone,
                customerAddress: `${address}, ${commune}`,
                customerCity: wilaya.name,
                notes: 'Custom PC Build', // Specific note for PC Build
                items: {
                    create: products.map(p => ({
                        productId: p.id,
                        title: p.title,
                        quantity: 1, // PC Build implies 1 of each usually
                        price: p.price,
                        image: p.image
                    }))
                }
            }
        });

        // WORKAROUND: Update shippingType manually if needed (likely fixed in schema but keeping safe)
        try {
            await prisma.$executeRawUnsafe(`UPDATE "Order" SET "shippingType" = '${deliveryType}' WHERE id = '${order.id}'`);
        } catch (e) {
            console.error('Failed to update shippingType', e);
        }

        // 5. Trigger Notification
        await createNotification(
            'order',
            'New PC Build Order',
            `PC Build order from ${fullName} for ${total} DA`,
            `/admin/orders/${order.id}`
        );

        return NextResponse.json({ success: true, orderId: order.id });

    } catch (error) {
        console.error('Checkout error:', error);
        return NextResponse.json({ error: 'Failed to place order' }, { status: 500 });
    }
}
