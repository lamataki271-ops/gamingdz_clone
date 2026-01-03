
import { getBrands } from '../src/lib/db';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('Testing getBrands function...');

    // Ensure at least one product has a brand
    const count = await prisma.product.count();
    if (count === 0) {
        console.log('No products found. Creating one...');
        await prisma.product.create({
            data: {
                id: BigInt(Date.now()),
                title: 'Brand Test',
                price: 100,
                image: 'test.jpg',
                category: 'TEST',
                subcategory: 'TEST',
                brand: 'TestBrand_Unique',
                isFeatured: false
            }
        });
    }

    const brands = await getBrands();
    console.log('Brands found:', brands);

    if (Array.isArray(brands) && brands.length > 0) {
        console.log('Verification SUCCESS: getBrands returned an array of strings.');
    } else {
        console.error('Verification FAILED: Brands list is empty or invalid.');
    }
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
