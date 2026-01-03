
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('Testing isFeatured toggle...');

    // 1. Create a dummy product
    const product = await prisma.product.create({
        data: {
            id: BigInt(Date.now()),
            title: 'Featured Test Product',
            price: 100,
            image: 'test.jpg',
            category: 'TEST',
            subcategory: 'TEST',
            brand: 'TEST',
            isFeatured: false
        }
    });

    const id = product.id;
    console.log(`Created product ${id} with isFeatured: ${product.isFeatured}`);

    // 2. Try to update using Raw SQL as done in the API
    const isFeaturedNew = true;
    console.log(`Updating isFeatured to ${isFeaturedNew} using Raw SQL...`);

    // Simulate what the API does:
    await prisma.$executeRaw`
        UPDATE Product 
        SET isFeatured = ${isFeaturedNew} 
        WHERE id = ${id}
    `;

    // 3. Verify
    // Fetch using Prisma client (which expects Boolean)
    const fetched = await prisma.product.findUnique({ where: { id } });
    console.log(`Fetched product isFeatured: ${fetched?.isFeatured}`);

    // Fetch using Raw SQL (to see what's really in DB)
    const raw: any[] = await prisma.$queryRaw`SELECT isFeatured FROM Product WHERE id = ${id}`;
    console.log(`Raw DB value: ${raw[0]?.isFeatured}`);

    // Cleanup
    await prisma.product.delete({ where: { id } });
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
