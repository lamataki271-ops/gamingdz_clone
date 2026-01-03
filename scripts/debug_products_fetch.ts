
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('Fetching products with findMany...');
    const products = await prisma.product.findMany({
        take: 1,
        orderBy: { id: 'desc' }
    });

    if (products.length > 0) {
        console.log('Keys in returned object:', Object.keys(products[0]));
        console.log('isFeatured value:', (products[0] as any).isFeatured);
    } else {
        console.log('No products found.');
    }
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
