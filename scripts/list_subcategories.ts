
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('Fetching subcategories...');
    const subcategories = await prisma.subcategory.findMany({
        orderBy: { name: 'asc' },
        include: { category: true }
    });

    console.log('Subcategories found:');
    subcategories.forEach(sub => {
        console.log(`- ${sub.name} (Category: ${sub.category.name})`);
    });

    const products = await prisma.product.findMany({
        take: 5,
        select: { category: true, subcategory: true }
    });
    console.log('\nSample Product Categories:');
    products.forEach(p => console.log(`${p.category} > ${p.subcategory}`));
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
