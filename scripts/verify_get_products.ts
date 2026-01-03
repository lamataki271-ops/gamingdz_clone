
import { getProducts } from '../src/lib/db';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('Testing getProducts function...');

    // Ensure at least one product has isFeatured = true
    const featured = await prisma.product.findFirst({ where: { isFeatured: true } });
    if (!featured) {
        console.log('No featured product found. Creating one...');
        await prisma.product.create({
            data: {
                id: BigInt(Date.now()),
                title: 'Featured Test',
                price: 100,
                image: 'test.jpg',
                category: 'TEST',
                subcategory: 'TEST',
                brand: 'TEST',
                isFeatured: true
            }
        });
    }

    const { products } = await getProducts(1, 10);
    const featuredProduct = products.find(p => p.isFeatured === true);

    if (featuredProduct) {
        console.log('Found featured product:', featuredProduct.title);
        console.log('isFeatured:', featuredProduct.isFeatured);
    } else {
        console.log('NO featured product found in getProducts result!');
        // Print one to see keys
        if (products.length > 0) {
            console.log('Sample keys:', Object.keys(products[0]));
        }
    }
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
