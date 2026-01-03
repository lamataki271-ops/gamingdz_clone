
import { prisma, createNotification } from '@/lib/db';

async function main() {
    console.log('Testing Notification System...');
    try {
        console.log('1. Creating notification...');
        await createNotification('system', 'Test Notification', 'This is a test', '/admin');
        console.log('   Create successful (no error thrown).');

        console.log('2. Fetching notifications via raw query...');
        const notifications = await prisma.$queryRaw<any[]>`
            SELECT * FROM Notification ORDER BY createdAt DESC LIMIT 5
        `;
        console.log(`   Fetched ${notifications.length} notifications.`);
        if (notifications.length > 0) {
            console.log('   Latest:', notifications[0]);
        }

    } catch (e) {
        console.error('ERROR:', e);
    }
}

main();
