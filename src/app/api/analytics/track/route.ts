import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { headers } from 'next/headers';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { page, userAgent } = body;
        const headersList = await headers();
        const ip = headersList.get('x-forwarded-for') || 'unknown';

        // Simple hash for anonymity (or use raw IP if preferred for admin stats)
        // For this clone, strict privacy compliance isn't the primary goal, but good practice.
        // We'll just store it as is or a simple reliable string for now.
        const ipHash = ip.split(',')[0].trim();

        await prisma.visit.create({
            data: {
                page,
                userAgent,
                ipHash
            }
        });

        // --- Notification Logic ---
        // Check if we need to send an hourly traffic report
        const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

        const lastTrafficNotification = await prisma.notification.findFirst({
            where: {
                type: 'traffic',
                createdAt: {
                    gte: oneHourAgo
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        });

        if (!lastTrafficNotification) {
            // Count visits in the last hour
            const visitsLastHour = await prisma.visit.count({
                where: {
                    createdAt: {
                        gte: oneHourAgo
                    }
                }
            });

            // Only notify if there's significant traffic or just periodically?
            // User requested "EVERY 1H", so we send it even if low, but maybe skip 0?
            // "I NEED TO RECIVE HOW MANY VISITS" implies seeing the number.

            if (visitsLastHour > 0) {
                await prisma.notification.create({
                    data: {
                        type: 'traffic',
                        title: 'Hourly Traffic Report',
                        message: `${visitsLastHour} visits received in the last hour.`,
                        link: '/admin'
                    }
                });
            }
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Tracking Error:', error);
        return NextResponse.json({ error: 'Failed to track visit' }, { status: 500 });
    }
}
