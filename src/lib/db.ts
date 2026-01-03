import 'server-only';
import { PrismaClient } from '@prisma/client';
import crypto from 'crypto';

const globalForPrisma = globalThis as unknown as { prismaNew: PrismaClient };

export const prisma = globalForPrisma.prismaNew || new PrismaClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prismaNew = prisma;

export interface User {
    id: string;
    name: string;
    email: string;
    passwordHash: string;
    role: 'admin' | 'client';
    createdAt: string;
}

export interface Product {
    id: number;
    title: string;
    price: number;
    oldPrice?: number | null;
    image: string;
    category: string;
    subcategory: string;
    brand: string;
    stock: number;
    images: string[];
    description: string;
    isFeatured?: boolean;
}

export interface Order {
    id: string;
    userId: string;
    items: {
        productId: number;
        title: string;
        quantity: number;
        price: number;
        image: string;
    }[];
    total: number;
    status: 'pending' | 'completed' | 'cancelled';
    paymentMethod: string;
    paymentStatus: string;
    createdAt: string;
    customerInfo: {
        name: string;
        email: string;
        address: string;
        city: string;
        phone: string;
    };
}

// Helper to convert BigInt to Number for JSON serialization
export function mapProduct(p: any): Product {
    return {
        ...p,
        id: Number(p.id),
        oldPrice: p.oldPrice || undefined,
        stock: p.stock || 0,
        images: p.images ? JSON.parse(p.images) : [],
        description: p.description || ''
    };
}

export async function getUsers(): Promise<User[]> {
    const users = await prisma.user.findMany();
    return users.map(u => ({
        ...u,
        role: u.role as 'admin' | 'client',
        createdAt: u.createdAt.toISOString()
    }));
}

export async function addUser(user: User): Promise<void> {
    await prisma.user.create({
        data: {
            id: user.id,
            name: user.name,
            email: user.email,
            passwordHash: user.passwordHash,
            role: user.role,
            createdAt: new Date(user.createdAt)
        }
    });
}

export async function findUserByEmail(email: string): Promise<User | undefined> {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return undefined;
    return {
        ...user,
        role: user.role as 'admin' | 'client',
        createdAt: user.createdAt.toISOString()
    };
}

export async function getProducts(page: number = 1, limit: number = 1000, search: string = ''): Promise<{ products: Product[], total: number }> {
    const skip = (page - 1) * limit;
    const searchQuery = `%${search}%`;

    // Count query
    const totalResult = await prisma.$queryRaw<any[]>`
        SELECT COUNT(*) as count FROM Product 
        WHERE ${search ? 1 : 1} = 1 
        AND (${search === ''} OR title LIKE ${searchQuery} OR category LIKE ${searchQuery})
    `;
    const total = Number(totalResult[0]?.count || 0);

    const products = await prisma.$queryRaw<any[]>`
        SELECT * FROM Product 
        WHERE ${search ? 1 : 1} = 1 
        AND (${search === ''} OR title LIKE ${searchQuery} OR category LIKE ${searchQuery})
        ORDER BY createdAt DESC 
        LIMIT ${limit} OFFSET ${skip}
    `;

    return {
        products: products.map(mapProduct),
        total
    };
}

export async function getAllProductIds(): Promise<number[]> {
    const products = await prisma.product.findMany({
        select: { id: true },
        orderBy: { id: 'desc' }
    });
    return products.map(p => Number(p.id));
}

export async function getBrands(): Promise<string[]> {
    // Get brands that are used in products
    const productBrands = await prisma.product.findMany({
        select: { brand: true },
        distinct: ['brand'],
    });

    // Get brands from the collections/definitions
    const collectionBrands = await prisma.brand.findMany({
        select: { name: true },
    });

    // Merge and deduplicate
    const uniqueBrands = new Set([
        ...productBrands.map(b => b.brand),
        ...collectionBrands.map(b => b.name)
    ]);

    // Return sorted
    return Array.from(uniqueBrands).sort((a, b) => a.localeCompare(b));
}

export async function getProductsByIds(ids: number[]): Promise<Product[]> {
    if (ids.length === 0) return [];

    // Use raw query to ensure we get all fields including potential future ones, 
    // effectively mirroring getProducts but with a WHERE IN clause.
    // However, Prisma client's findMany with where in is usually safe enough if the schema is up to date.
    // Given previous issues with 'isFeatured', let's stick to safe patterns if possible, 
    // but for specific IDs findMany is cleaner. Let's try findMany first as it's standard,
    // and if we hit issues we can revert to raw.
    // Actually, to be consistent with getProducts which used raw for safety, let's use raw here too if possible,
    // but mapping the IN clause in raw SQL is tricky with template UI.
    // Let's stick to Prisma.findMany for now, assuming the schema is relatively stable for these core fields.
    // If 'isFeatured' is missing it's not critical for checkout summary.

    const products = await prisma.product.findMany({
        where: {
            id: { in: ids.map(id => BigInt(id)) }
        }
    });

    return products.map(mapProduct);
}

export async function addProduct(product: Product): Promise<Product> {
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

    // We can rely on description being saved normally now as it's a new field, 
    // but the images field still needs raw query if client is stale.
    // However, since we added description to schema, let's try standard create first.
    // If we need to raw update description due to locking, we would do it here.

    // Update images/description using Raw SQL to bypass stale Prisma Client
    const imagesJson = JSON.stringify(product.images);
    await prisma.$executeRaw`UPDATE Product SET images = ${imagesJson}, description = ${product.description} WHERE id = ${BigInt(newProduct.id)}`;

    return mapProduct({ ...newProduct, images: imagesJson, description: product.description });
}

export async function addOrder(order: Order): Promise<void> {
    await prisma.order.create({
        data: {
            id: order.id,
            userId: order.userId,
            total: order.total,
            status: order.status,
            paymentMethod: order.paymentMethod,
            paymentStatus: order.paymentStatus,
            createdAt: new Date(order.createdAt),
            customerName: order.customerInfo.name,
            customerEmail: order.customerInfo.email,
            customerAddress: order.customerInfo.address,
            customerCity: order.customerInfo.city,
            customerPhone: order.customerInfo.phone,
            items: {
                create: order.items.map(item => ({
                    productId: BigInt(item.productId),
                    title: item.title,
                    quantity: item.quantity,
                    price: item.price,
                    image: item.image
                }))
            }
        }
    });

    await createNotification(
        'order',
        'New Order Received',
        `New order from ${order.customerInfo.name} for ${order.total} DA`,
        `/admin/orders/${order.id}`
    );
}

export async function getUserOrders(userId: string): Promise<Order[]> {
    const orders = await prisma.order.findMany({
        where: { userId },
        include: { items: true },
        orderBy: { createdAt: 'desc' }
    });

    return orders.map(order => {
        const o = order as any;
        return {
            id: o.id,
            userId: o.userId,
            items: o.items.map((item: any) => ({
                productId: Number(item.productId),
                title: item.title,
                quantity: item.quantity,
                price: item.price,
                image: item.image
            })),
            total: o.total,
            status: o.status as 'pending' | 'completed' | 'cancelled',
            paymentMethod: o.paymentMethod || 'cod',
            paymentStatus: o.paymentStatus || 'pending',
            createdAt: o.createdAt.toISOString(),
            customerInfo: {
                name: o.customerName,
                email: o.customerEmail,
                address: o.customerAddress,
                city: o.customerCity,
                phone: o.customerPhone
            }
        };
    });
}

export async function createNotification(type: string, title: string, message: string, link?: string): Promise<void> {
    try {
        await prisma.$executeRaw`
            INSERT INTO Notification (id, type, title, message, isRead, link, createdAt)
            VALUES (${crypto.randomUUID()}, ${type}, ${title}, ${message}, ${false}, ${link || null}, ${Date.now()})
        `;
    } catch (error) {
        console.error('Failed to create notification:', error);
    }
}

export async function recordVisit(page: string, userAgent?: string, ipHash?: string): Promise<void> {
    try {
        await prisma.$executeRaw`
            INSERT INTO Visit (id, page, userAgent, ipHash, createdAt)
            VALUES (${crypto.randomUUID()}, ${page}, ${userAgent || null}, ${ipHash || null}, ${Date.now()})
        `;
    } catch (error) {
        console.error('Failed to record visit:', error);
    }
}


