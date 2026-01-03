
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('Checking latest product...');
    const product = await prisma.product.findFirst({
        orderBy: { id: 'desc' },
    });

    if (!product) {
        console.log('No products found.');
        return;
    }

    console.log('Product ID:', product.id.toString());
    console.log('Product Title:', product.title);
    console.log('Main Image:', product.image);
    // @ts-ignore
    console.log('Raw Images Field:', product.images);

    // @ts-ignore
    if (product.images) {
        try {
            // @ts-ignore
            const parsed = JSON.parse(product.images);
            console.log('Parsed Images:', parsed);
            console.log('Is Array?', Array.isArray(parsed));
            console.log('Length:', parsed.length);
        } catch (e) {
            console.log('Failed to parse images JSON:', e);
        }
    } else {
        console.log('Images field is null or undefined');
    }
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
