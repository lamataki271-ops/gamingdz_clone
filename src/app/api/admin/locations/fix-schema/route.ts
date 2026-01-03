import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
    try {
        try {
            // Try adding shippingPrice column (might fail if exists)
            await prisma.$executeRawUnsafe(`ALTER TABLE Wilaya ADD COLUMN shippingPrice FLOAT DEFAULT 0`);
            console.log("Added shippingPrice column");
        } catch (e) {
            console.log("shippingPrice column might already exist or error:", e.message);
        }

        try {
            // Try adding deskPrice column (might fail if exists)
            await prisma.$executeRawUnsafe(`ALTER TABLE Wilaya ADD COLUMN deskPrice FLOAT DEFAULT 0`);
            console.log("Added deskPrice column");
        } catch (e) {
            console.log("deskPrice column might already exist or error:", e.message);
        }

        return NextResponse.json({ success: true, message: 'Schema columns ensured' });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
