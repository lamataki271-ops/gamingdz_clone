
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        await prisma.$executeRaw`UPDATE Notification SET isRead = 1 WHERE id = ${id}`;
        return NextResponse.json({ message: 'Notification marked as read' });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to update notification' }, { status: 500 });
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        await prisma.$executeRaw`DELETE FROM Notification WHERE id = ${id}`;
        return NextResponse.json({ message: 'Notification deleted' });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to delete notification' }, { status: 500 });
    }
}
