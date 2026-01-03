import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const unreadOnly = searchParams.get('unreadOnly') === 'true';

        let notifications;
        if (unreadOnly) {
            notifications = await prisma.$queryRaw<any[]>`
                SELECT * FROM Notification WHERE isRead = 0 ORDER BY createdAt DESC LIMIT 50
            `;
        } else {
            notifications = await prisma.$queryRaw<any[]>`
                SELECT * FROM Notification ORDER BY createdAt DESC LIMIT 50
            `;
        }

        // Parse dates and booleans for client consistency
        const sanitized = notifications.map(n => ({
            ...n,
            isRead: Boolean(n.isRead),
            createdAt: new Date(n.createdAt).toISOString()
        }));

        return NextResponse.json(sanitized);
    } catch (error) {
        console.error('Failed to fetch notifications:', error);
        return NextResponse.json({ error: 'Failed to fetch notifications' }, { status: 500 });
    }
}

export async function PATCH(request: Request) {
    try {
        // Mark all as read
        await prisma.$executeRaw`UPDATE Notification SET isRead = 1 WHERE isRead = 0`;
        return NextResponse.json({ message: 'All notifications marked as read' });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to update notifications' }, { status: 500 });
    }
}
