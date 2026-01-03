
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log('Checking Settings table schema...');

    try {
        // Try to select the new columns. If it fails, they don't exist.
        await prisma.$queryRaw`SELECT contactPhones, contactEmails, addressLines, openingHours, mapUrl FROM Settings LIMIT 1`;
        console.log('Columns already exist.');
    } catch (e) {
        console.log('Columns missing. Adding them now...');
        try {
            await prisma.$executeRawUnsafe(`ALTER TABLE Settings ADD COLUMN contactPhones TEXT DEFAULT '[]'`);
            await prisma.$executeRawUnsafe(`ALTER TABLE Settings ADD COLUMN contactEmails TEXT DEFAULT '[]'`);
            await prisma.$executeRawUnsafe(`ALTER TABLE Settings ADD COLUMN addressLines TEXT DEFAULT '[]'`);
            await prisma.$executeRawUnsafe(`ALTER TABLE Settings ADD COLUMN openingHours TEXT DEFAULT '[]'`);
            await prisma.$executeRawUnsafe(`ALTER TABLE Settings ADD COLUMN mapUrl TEXT DEFAULT ''`);
            console.log('Columns added successfully.');
        } catch (alterError) {
            console.error('Failed to alter table:', alterError);
        }
    }
}

main()
    .catch(e => console.error(e))
    .finally(async () => {
        await prisma.$disconnect();
    });
