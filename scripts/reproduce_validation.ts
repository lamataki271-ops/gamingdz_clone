
import { ProductSchema } from '../src/lib/schema';

function testValidation() {
    const product = {
        title: 'Test',
        price: 0,
        image: 'img.jpg',
        category: 'cat',
        subcategory: 'sub',
        brand: 'brand',
        stock: 0,
        images: [],
        description: ''
    };

    const result = ProductSchema.safeParse(product);
    if (!result.success) {
        console.log('Validation FAILED as expected');
        console.log(JSON.stringify(result.error.flatten(), null, 2));
    } else {
        console.log('Validation SUCCEEDED (Unexpected)');
    }
}

testValidation();
