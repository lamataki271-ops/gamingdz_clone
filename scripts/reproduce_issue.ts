
import { addProduct } from '../src/lib/db';

async function main() {
    console.log('Attempting to add a product...');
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
            images: ['/uploads/test.jpg'],
            description: 'Test description'
        };

        const result = await addProduct(product as any);
        console.log('Product added successfully:', result);
    } catch (error) {
        console.error('Failed to add product:', error);
    }
}

main();
