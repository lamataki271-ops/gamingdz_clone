
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('Seeding brands...');

    // Get all unique brands from products
    const products = await prisma.product.findMany({
        select: { brand: true },
        distinct: ['brand'],
    });

    const brands = products.map(p => p.brand).filter(Boolean);

    console.log(`Found ${brands.length} unique brands.`);

    for (const name of brands) {
        const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

        await prisma.brand.upsert({
            where: { name },
            update: {},
            create: {
                name,
                slug,
            },
        });
        console.log(`Processed brand: ${name}`);
    }

    console.log('Seeding completed.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
