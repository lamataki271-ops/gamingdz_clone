import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { cookies } from 'next/headers';
import { verifySession } from '@/lib/auth';

async function checkAdmin() {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('auth_session');

    if (!sessionCookie) return null;

    try {
        const session = await verifySession(sessionCookie.value);
        if (session?.role !== 'admin') return null;
        return session;
    } catch {
        return null;
    }
}

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    if (!await checkAdmin()) {
        return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { id } = await params;

        const user = await prisma.user.findUnique({
            where: { id },
            include: {
                orders: {
                    orderBy: { createdAt: 'desc' },
                    include: {
                        _count: {
                            select: { items: true }
                        }
                    }
                },
                _count: {
                    select: { orders: true }
                }
            }
        });

        if (!user) {
            return NextResponse.json({ message: 'User not found' }, { status: 404 });
        }

        // Calculate stats
        const totalSpent = user.orders.reduce((sum, order) => sum + order.total, 0);

        return NextResponse.json({
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                createdAt: user.createdAt,
                stats: {
                    totalOrders: user._count.orders,
                    totalSpent
                },
                orders: user.orders.map(order => ({
                    id: order.id,
                    total: order.total,
                    status: order.status,
                    createdAt: order.createdAt,
                    itemsCount: order._count.items
                }))
            }
        });

    } catch (error) {
        console.error('Error fetching user details:', error);
        return NextResponse.json({ message: 'Internal Error' }, { status: 500 });
    }
}
