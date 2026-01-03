import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { cookies } from 'next/headers';
import { verifySession } from '@/lib/auth';

// Helper to verify admin access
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

export async function GET(req: NextRequest) {
    if (!await checkAdmin()) {
        return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';
    const role = searchParams.get('role') || 'all';
    const sort = searchParams.get('sort') || 'role'; // Default sort by role (admin first effectively if asc)
    const order = (searchParams.get('order') || 'asc') as 'asc' | 'desc'; // Default asc for role puts admin before client

    const skip = (page - 1) * limit;

    const where: any = {};

    if (search) {
        where.OR = [
            { name: { contains: search } },
            { email: { contains: search } }
        ];
    }

    if (role && role !== 'all') {
        where.role = role;
    }

    // Determine sorting logic
    let orderBy: any = {};
    if (sort === 'date') {
        orderBy = { createdAt: order };
    } else if (sort === 'orders') {
        orderBy = { orders: { _count: order } };
    } else if (sort === 'role') {
        orderBy = { role: order };
    } else {
        orderBy = { role: 'asc' }; // Fallback
    }

    try {
        const [users, total] = await prisma.$transaction([
            prisma.user.findMany({
                where,
                skip,
                take: limit,
                orderBy,
                select: {
                    id: true,
                    name: true,
                    email: true,
                    role: true,
                    createdAt: true,
                    _count: {
                        select: { orders: true }
                    }
                }
            }),
            prisma.user.count({ where })
        ]);

        // Get stats for cards
        // Note: For large datasets, separate API call or cached stats is better. 
        // For this scale, counting all is fine or we can mock/estimate if slow.
        // Let's do a quick count for the summary cards
        const totalUsers = await prisma.user.count();
        const adminCount = await prisma.user.count({ where: { role: 'admin' } });
        const clientCount = await prisma.user.count({ where: { role: 'client' } });

        // New users today
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);
        const newUsersToday = await prisma.user.count({
            where: { createdAt: { gte: startOfDay } }
        });

        return NextResponse.json({
            users,
            pagination: {
                total,
                pages: Math.ceil(total / limit),
                page,
                limit
            },
            stats: {
                total: totalUsers,
                admins: adminCount,
                clients: clientCount,
                today: newUsersToday
            }
        });

    } catch (error) {
        console.error('Error fetching users:', error);
        return NextResponse.json({ message: 'Internal Error' }, { status: 500 });
    }
}

import { hashPassword } from '@/lib/password';

// ... (existing imports)

export async function PUT(req: NextRequest) {
    if (!await checkAdmin()) {
        return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await req.json();
        const { id, role, name, email, password } = body;

        if (!id || !['admin', 'client'].includes(role) || !name || !email) {
            return NextResponse.json({ message: 'Invalid data' }, { status: 400 });
        }

        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser && existingUser.id !== id) {
            return NextResponse.json({ message: 'Email already in use' }, { status: 409 });
        }

        const updateData: any = { role, name, email };
        if (password && password.trim() !== '') {
            updateData.passwordHash = await hashPassword(password);
        }

        const updatedUser = await prisma.user.update({
            where: { id },
            data: updateData,
            select: { id: true, name: true, email: true, role: true }
        });

        return NextResponse.json({ success: true, user: updatedUser });
    } catch (error) {
        console.error('Update failed', error);
        return NextResponse.json({ message: 'Update failed' }, { status: 500 });
    }
}

export async function DELETE(req: NextRequest) {
    if (!await checkAdmin()) {
        return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await req.json();
        const { ids } = body;

        if (!ids || !Array.isArray(ids) || ids.length === 0) {
            return NextResponse.json({ message: 'Invalid IDs' }, { status: 400 });
        }

        // Prevent deleting self? (Optional safety)
        // const currentUser = await checkAdmin();
        // if (ids.includes(currentUser.id)) ...

        // Cascade delete orders first? 
        // Prisma schema should handle it or we delete manually.
        // Orders are usually critical data, but let's assume if we delete a user we delete their data.
        // Ideally we soft delete, but for this app hard delete is requested.

        await prisma.$transaction([
            prisma.order.deleteMany({ where: { userId: { in: ids } } }), // Disconnect or delete orders
            prisma.user.deleteMany({ where: { id: { in: ids } } })
        ]);

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Delete error', error);
        return NextResponse.json({ message: 'Delete failed' }, { status: 500 });
    }
}
