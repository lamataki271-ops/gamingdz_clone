
import { PrismaClient } from '@prisma/client';
import crypto from 'crypto';

const prisma = new PrismaClient();

async function createNotification(type: string, title: string, message: string, link?: string) {
    try {
        console.log('Inserting notification...');
        await prisma.$executeRaw`
            INSERT INTO Notification (id, type, title, message, isRead, link, createdAt)
            VALUES (${crypto.randomUUID()}, ${type}, ${title}, ${message}, ${false}, ${link || null}, ${Date.now()})
        `;
        console.log('Insert successful.');
    } catch (error) {
        console.error('Failed to create notification:', error);
    }
}

async function main() {
    console.log('Testing Notification System (Standalone)...');
    try {
        await createNotification('system', 'Standalone Test', 'Testing outside Next.js', '/test');

        const notifications = await prisma.$queryRaw<any[]>`
            SELECT * FROM Notification ORDER BY createdAt DESC LIMIT 5
        `;
        console.log(`Fetched ${notifications.length} notifications.`);
        console.log(notifications);

    } catch (e) {
        console.error('ERROR:', e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
