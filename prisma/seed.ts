import { PrismaClient } from '@prisma/client';
import fs from 'fs/promises';
import path from 'path';

const prisma = new PrismaClient();
const DB_PATH = path.join(process.cwd(), 'src', 'data', 'db.json');

async function main() {
    try {
        const data = await fs.readFile(DB_PATH, 'utf-8');
        const jsonDb = JSON.parse(data);

        console.log('Migrating users...');
        for (const user of jsonDb.users || []) {
            await prisma.user.upsert({
                where: { email: user.email },
                update: {},
                create: {
                    id: user.id || undefined,
                    name: user.name,
                    email: user.email,
                    passwordHash: user.passwordHash,
                    role: user.role,
                    createdAt: new Date(user.createdAt),
                },
            });
        }

        console.log('Migrating products...');
        for (const product of jsonDb.products || []) {
            await prisma.product.upsert({
                where: { id: BigInt(product.id) },
                update: {},
                create: {
                    id: BigInt(product.id),
                    title: product.title,
                    price: product.price,
                    oldPrice: product.oldPrice,
                    image: product.image,
                    category: product.category,
                    subcategory: product.subcategory,
                    brand: product.brand,
                },
            });
        }

        console.log('Migrating orders...');
        for (const order of jsonDb.orders || []) {
            // Create order first
            const newOrder = await prisma.order.create({
                data: {
                    id: order.id,
                    userId: order.userId,
                    total: order.total,
                    status: order.status,
                    createdAt: new Date(order.createdAt),
                    // Flatten customer info
                    customerName: order.customerInfo.name,
                    customerEmail: order.customerInfo.email,
                    customerAddress: order.customerInfo.address,
                    customerCity: order.customerInfo.city,
                    customerPhone: order.customerInfo.phone,
                },
            });

            // Create items
            for (const item of order.items) {
                await prisma.orderItem.create({
                    data: {
                        orderId: newOrder.id,
                        productId: BigInt(item.productId),
                        title: item.title,
                        quantity: item.quantity,
                        price: item.price,
                        image: item.image,
                    },
                });
            }
        }

        console.log('Migration completed successfully.');
    } catch (e) {
        console.error('Migration failed:', e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
