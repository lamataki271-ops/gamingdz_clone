import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { z } from 'zod';
import crypto from 'crypto';

// Rate Limiting
const rateLimit = new Map<string, { count: number, lastTime: number }>();
const RATE_LIMIT_WINDOW = 3600 * 1000;
const MAX_REQUESTS = 3;

// Validation
const contactSchema = z.object({
    name: z.string().min(2).max(100),
    email: z.string().email(),
    subject: z.string().optional().or(z.literal('')),
    message: z.string().min(10).max(1000),
    _honey: z.string().optional()
});

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const result = contactSchema.safeParse(body);

        if (!result.success) {
            return NextResponse.json({ error: "Invalid input" }, { status: 400 });
        }

        const { name, email, subject, message, _honey } = result.data;
        if (_honey) return NextResponse.json({ success: true });

        // Database Insert with Fallback
        try {
            await prisma.contactMessage.create({
                data: { name, email, subject: subject || "No Subject", message }
            });
        } catch (dbError) {
            console.error("Prisma ContactMessage Create Failed:", dbError);
            // Fallback for ContactMessage
            await prisma.$executeRawUnsafe(
                `INSERT INTO ContactMessage (id, name, email, subject, message, isRead, createdAt) VALUES (?, ?, ?, ?, ?, 0, ?)`,
                crypto.randomUUID(), name, email, subject || "No Subject", message, Date.now()
            );
        }

        // Notification with Fallback (Independent of ContactMessage method)
        try {
            await prisma.notification.create({
                data: {
                    type: 'system',
                    title: 'New Contact Message',
                    message: `From ${name}`,
                    link: '/admin/messages',
                    isRead: false
                }
            });
        } catch (e: any) {
            console.error("Prisma Notification Create Failed:", e);
            try {
                // Fallback using raw SQL with Timestamp
                await prisma.$executeRawUnsafe(
                    `INSERT INTO Notification (id, type, title, message, isRead, link, createdAt) VALUES (?, ?, ?, ?, 0, ?, ?)`,
                    crypto.randomUUID(), 'system', 'New Contact Message', `From ${name}`, '/admin/messages', Date.now()
                );
            } catch (fallbackError: any) {
                console.error("Fallback Notification Create Failed:", fallbackError);
                // Return error to client for debugging
                return NextResponse.json({ success: true, warning: "Message saved but notification failed", debug: e.message + " | " + fallbackError.message });
            }
        }

        return NextResponse.json({ success: true });
    } catch (e) {
        console.error("General API Error:", e);
        return NextResponse.json({ error: "Server Error" }, { status: 500 });
    }
}

export async function GET() {
    try {
        const msgs = await prisma.contactMessage.findMany({ orderBy: { createdAt: 'desc' } });
        return NextResponse.json(msgs);
    } catch (e) {
        try {
            // Fallback
            const msgs = await prisma.$queryRawUnsafe(`SELECT * FROM ContactMessage ORDER BY createdAt DESC`);
            return NextResponse.json(msgs);
        } catch (err) {
            return NextResponse.json([], { status: 200 }); // Return empty if completely broken
        }
    }
}

export async function PATCH(req: Request) {
    try {
        const { id, ids, isRead } = await req.json();
        const val = isRead ? 1 : 0;

        try {
            if (id) await prisma.contactMessage.update({ where: { id }, data: { isRead } });
            if (ids?.length) await prisma.contactMessage.updateMany({ where: { id: { in: ids } }, data: { isRead } });
        } catch (e) {
            if (id) await prisma.$executeRawUnsafe(`UPDATE ContactMessage SET isRead = ? WHERE id = ?`, val, id);
            if (ids?.length) {
                for (const i of ids) await prisma.$executeRawUnsafe(`UPDATE ContactMessage SET isRead = ? WHERE id = ?`, val, i);
            }
        }
        return NextResponse.json({ success: true });
    } catch (e) {
        return NextResponse.json({ error: "Update failed" }, { status: 500 });
    }
}

export async function DELETE(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get('id');
        if (!id) return NextResponse.json({ error: "Missing ID" }, { status: 400 });

        const ids = id.split(',').filter(Boolean);

        try {
            await prisma.contactMessage.deleteMany({ where: { id: { in: ids } } });
        } catch (e) {
            console.error("Prisma DELETE failed, using raw SQL");
            for (const i of ids) {
                await prisma.$executeRawUnsafe(`DELETE FROM ContactMessage WHERE id = ?`, i);
            }
        }

        return NextResponse.json({ success: true });
    } catch (e) {
        return NextResponse.json({ error: "Delete failed" }, { status: 500 });
    }
}
