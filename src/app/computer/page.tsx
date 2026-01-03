import { prisma, mapProduct } from '@/lib/db';
import ComputerBuilder from '@/components/ComputerBuilder';

export const dynamic = 'force-dynamic';

export default async function ComputerPage() {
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

    const products = rawProducts.map(mapProduct);

    return <ComputerBuilder products={products} />;
}

