import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { price, type, isFree } = body;
        console.log('DEBUG: Bulk Price API', { price, type, isFree });

        let count = 0;

        // Handle Price Update
        if (price !== undefined) {
            const val = parseFloat(price);
            if (type === 'desk') {
                const result = await prisma.$executeRaw`UPDATE "Wilaya" SET "deskPrice" = ${val}`;
                count = result;
            } else {
                const result = await prisma.$executeRaw`UPDATE "Wilaya" SET "shippingPrice" = ${val}`;
                count = result;
            }
            return NextResponse.json({ success: true, message: `Updated prices for ${count} locations` });
        }

        // Handle Free Toggle Update
        if (isFree !== undefined) {
            let result;
            if (type === 'desk') {
                result = await prisma.wilaya.updateMany({
                    data: {
                        isDeskFreeShipping: isFree
                    }
                });
            } else {
                result = await prisma.wilaya.updateMany({
                    data: {
                        isFreeShipping: isFree
                    }
                });
            }
            return NextResponse.json({ success: true, message: `Updated Free Shipping status for ${result.count} locations` });
        }

        return NextResponse.json({ error: 'No valid action provided' }, { status: 400 });

    } catch (error) {
        console.error('Bulk update error:', error);
        return NextResponse.json({ error: 'Failed to update prices' }, { status: 500 });
    }
}
