import { PrismaClient } from '@prisma/client';
import fs from 'fs/promises';
import path from 'path';

const prisma = new PrismaClient();
const DB_PATH = path.join(process.cwd(), 'src', 'data', 'db.json');

async function checkCounts() {
    const data = await fs.readFile(DB_PATH, 'utf-8');
    const jsonDb = JSON.parse(data);

    const sqlUsers = await prisma.user.count();
    const sqlProducts = await prisma.product.count();
    const sqlOrders = await prisma.order.count();

    console.log('--- COMPARISON ---');
    console.log(`Users    | JSON: ${jsonDb.users?.length || 0} | SQL: ${sqlUsers}`);
    console.log(`Products | JSON: ${jsonDb.products?.length || 0} | SQL: ${sqlProducts}`);
    console.log(`Orders   | JSON: ${jsonDb.orders?.length || 0} | SQL: ${sqlOrders}`);

    const extraKeys = Object.keys(jsonDb).filter(k => !['users', 'products', 'orders'].includes(k));
    if (extraKeys.length > 0) {
        console.log('WARNING: Found extra keys in db.json:', extraKeys);
    } else {
        console.log('No extra keys found in db.json.');
    }
}

checkCounts()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
