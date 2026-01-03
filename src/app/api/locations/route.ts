import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        // Fetch Wilayas with Communes using Prisma Client
        const wilayas = await prisma.wilaya.findMany({
            where: { active: true },
            include: {
                communes: {
                    orderBy: { name: 'asc' }
                }
            },
            orderBy: { id: 'asc' }
        });

        const result = wilayas.map(w => ({
            id: Number(w.id),
            name: w.name,
            arName: w.arName,
            shippingPrice: w.shippingPrice,
            deskPrice: w.deskPrice,
            isFreeShipping: w.isFreeShipping ?? false,
            isDeskFreeShipping: w.isDeskFreeShipping ?? false,
            communes: w.communes.map(c => ({
                id: Number(c.id),
                name: c.name,
                arName: c.arName
            }))
        }));

        console.log('DEBUG: Locations API Returning', result.length, 'locations. First:', result[0]);
        return NextResponse.json(result);
    } catch (error) {
        console.error("Fetch locations error:", error);
        // If the table doesn't exist yet, return empty array instead of 500
        if ((error as Error).message.includes('no such table')) {
            return NextResponse.json([]);
        }
        return NextResponse.json({ error: 'Failed to fetch locations' }, { status: 500 });
    }
}
