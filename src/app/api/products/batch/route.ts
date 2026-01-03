
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function DELETE(request: Request) {
    try {
        const body = await request.json();
        const { ids } = body;

        if (!ids || !Array.isArray(ids) || ids.length === 0) {
            return NextResponse.json({ error: 'Invalid or empty IDs list' }, { status: 400 });
        }

        // Convert IDs to BigInt for Prisma
        const bigIntIds = ids.map((id: number) => BigInt(id));

        // Use transaction to ensure data integrity
        await prisma.$transaction(async (tx) => {
            // 1. Delete associated OrderItems first (Simulate Cascade Delete)
            // We use deleteMany which translates to DELETE FROM table WHERE ...
            await tx.orderItem.deleteMany({
                where: {
                    productId: { in: bigIntIds }
                }
            });

            // 2. Delete the Products using Raw SQL to bypass any Stale Client issues
            // We join the IDs into a comma-separated string for the IN clause
            const idsString = ids.join(',');
            await tx.$executeRawUnsafe(`DELETE FROM Product WHERE id IN (${idsString})`);
        });

        return NextResponse.json({ message: 'Products deleted successfully', count: ids.length });
    } catch (error) {
        console.error('Batch delete error:', error);
        return NextResponse.json({ error: 'Failed to delete products' }, { status: 500 });
    }
}
