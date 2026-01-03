import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
    try {
        await prisma.$executeRaw`ALTER TABLE Wilaya ADD COLUMN shippingPrice FLOAT DEFAULT 0`;
        return NextResponse.json({ message: 'Schema updated successfully' });
    } catch (error) {
        return NextResponse.json({ error: (error as Error).message });
    }
}
