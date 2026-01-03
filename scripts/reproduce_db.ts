
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function addProduct(product: any) {
    console.log('Creating product...');
    const newProduct = await prisma.product.create({
        data: {
            id: BigInt(product.id),
            title: product.title,
            price: product.price,
            oldPrice: product.oldPrice,
            image: product.image,
            category: product.category,
            subcategory: product.subcategory,
            brand: product.brand,
            stock: product.stock,
        } as any
    });
    console.log('Product created with ID:', newProduct.id);

    // Update images/description using Raw SQL
    const imagesJson = JSON.stringify(product.images);
    console.log('Updating images/description...');
    await prisma.$executeRaw`UPDATE Product SET images = ${imagesJson}, description = ${product.description} WHERE id = ${BigInt(newProduct.id)}`;
    console.log('Product updated.');

    return newProduct;
}

async function main() {
    try {
        const product = {
            id: Date.now(),
            title: 'Test Product ' + Date.now(),
            price: 1000,
            image: '/uploads/test.jpg',
            category: 'COMPOSANTS',
            subcategory: 'CARTES GRAPHIQUES',
            brand: 'Gigabyte',
            stock: 10,
            images: ['/uploads/test.jpg', '/uploads/test2.jpg'],
            description: 'Test description content'
        };

        await addProduct(product);
        console.log('Success!');
    } catch (error) {
        console.error('FAILED:', error);
    } finally {
        await prisma.$disconnect();
    }
}

main();
