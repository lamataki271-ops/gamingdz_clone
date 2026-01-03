
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testBulkUpdate() {
    console.log('--- Starting Standalone Bulk Update Test ---');

    try {
        // 1. Raw Select to check keys
        const rawResult = await prisma.$queryRaw<any[]>`SELECT * FROM "Wilaya" LIMIT 1`;
        console.log('Raw Result Keys:', Object.keys(rawResult[0]));

        // 2. Test SET TRUE
        console.log('Testing SET TRUE (Passing boolean)...');
        const isFreeTrue = true;
        try {
            const resultTrue = await prisma.$executeRaw`UPDATE "Wilaya" SET "isFreeShipping" = ${isFreeTrue}`;
            console.log('Update Result (True):', resultTrue);
        } catch (err) {
            console.log('Update (True) failed:', err);
        }

        const checkTrue = await prisma.$queryRaw<any[]>`SELECT isFreeShipping FROM "Wilaya" LIMIT 3`;
        console.log('State after TRUE (First 3):', checkTrue);

        // 3. Test SET FALSE
        console.log('Testing SET FALSE (Passing boolean)...');
        const isFreeFalse = false;
        try {
            const resultFalse = await prisma.$executeRaw`UPDATE "Wilaya" SET "isFreeShipping" = ${isFreeFalse}`;
            console.log('Update Result (False):', resultFalse);
        } catch (err) {
            console.log('Update (False) failed:', err);
        }

        const checkFalse = await prisma.$queryRaw<any[]>`SELECT isFreeShipping FROM "Wilaya" LIMIT 3`;
        console.log('State after FALSE (First 3):', checkFalse);

    } catch (e) {
        console.error('CRITICAL ERROR:', e);
    } finally {
        await prisma.$disconnect();
    }
}

testBulkUpdate();
