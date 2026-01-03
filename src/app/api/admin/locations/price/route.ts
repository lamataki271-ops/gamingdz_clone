import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { wilayaId, price, type, isFree } = body; // type is 'home' or 'desk'

        if (!wilayaId) {
            return NextResponse.json({ error: 'Missing parameters' }, { status: 400 });
        }

        const id = parseInt(wilayaId);

        if (type === 'desk') {
            if (isFree !== undefined) {
                // Update toggle only
                const flag = isFree ? 1 : 0;
                await prisma.$executeRaw`UPDATE "Wilaya" SET "isDeskFreeShipping" = ${flag} WHERE id = ${id}`;
            }
            if (price !== undefined) {
                // Update price
                const val = parseFloat(price);
                await prisma.$executeRaw`UPDATE "Wilaya" SET "deskPrice" = ${val} WHERE id = ${id}`;
            }
        } else {
            if (isFree !== undefined) {
                // Update toggle only
                const flag = isFree ? 1 : 0;
                await prisma.$executeRaw`UPDATE "Wilaya" SET "isFreeShipping" = ${flag} WHERE id = ${id}`;
            }
            if (price !== undefined) {
                // Update price
                const val = parseFloat(price);
                await prisma.$executeRaw`UPDATE "Wilaya" SET "shippingPrice" = ${val} WHERE id = ${id}`;
            }
        }

        return NextResponse.json({ success: true, message: 'Price updated' });

    } catch (error) {
        console.error('Update price error:', error);
        return NextResponse.json({ error: 'Failed to update price' }, { status: 500 });
    }
}
