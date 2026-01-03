
import { PrismaClient } from '@prisma/client';
import { mapProduct } from '../src/lib/db';

const prisma = new PrismaClient();

async function main() {
    console.log('Verifying Computer Builder data fetching...');

    // Fetch all components
    const componentRoot = 'COMPOSANTS';
    const rawProducts = await prisma.product.findMany({
        where: {
            category: componentRoot
        },
        orderBy: {
            price: 'asc'
        }
    });

    console.log(`Found ${rawProducts.length} raw products in category '${componentRoot}'.`);

    const products = rawProducts.map(mapProduct);

    console.log('Mapped products successfully.');

    // Verify some critical fields
    if (products.length > 0) {
        const p = products[0];
        console.log('Sample Product:', {
            id: p.id,
            title: p.title,
            price: p.price,
            subcategory: p.subcategory,
            category: p.category
        });

        if (typeof p.id !== 'number') console.error('ERROR: ID should be number');
        if (!p.subcategory) console.error('ERROR: Subcategory missing');
    } else {
        console.warn('WARNING: No products found. Cannot verify structure.');
    }
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
