import { NextResponse } from 'next/server';
import { findUserByEmail } from '@/lib/db';
import { signSession } from '@/lib/auth';
import { verifyPassword } from '@/lib/password';
import { cookies } from 'next/headers';
import { LoginSchema } from '@/lib/schema';
import rateLimit from '@/lib/rate-limit';

const limiter = rateLimit({
    interval: 60 * 1000, // 60 seconds
    uniqueTokenPerInterval: 500, // Max 500 users per second
});

export async function POST(request: Request) {
    try {
        // Rate Limiter
        try {
            await limiter.check(5, 'CACHE_TOKEN'); // 5 requests per minute
        } catch {
            return NextResponse.json(
                { message: 'Too many requests' },
                { status: 429 }
            );
        }

        const body = await request.json();

        // Validate input
        const result = LoginSchema.safeParse(body);
        if (!result.success) {
            return NextResponse.json(
                { message: 'Invalid input', errors: result.error.flatten() },
                { status: 400 }
            );
        }

        const { email, password } = result.data;

        const user = await findUserByEmail(email);
        if (!user) {
            return NextResponse.json(
                { message: 'Invalid credentials' },
                { status: 401 }
            );
        }

        const isValid = await verifyPassword(password, user.passwordHash);
        if (!isValid) {
            return NextResponse.json(
                { message: 'Invalid credentials' },
                { status: 401 }
            );
        }

        // Create signed session
        const sessionPayload = {
            id: user.id,
            email: user.email,
            role: user.role,
            name: user.name
        };
        const token = await signSession(sessionPayload);

        const cookieStore = await cookies();
        cookieStore.set('auth_session', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: 60 * 60 * 24 * 7, // 1 week
            path: '/',
            sameSite: 'lax',
        });

        // Remove legacy insecure cookie if present
        cookieStore.delete('admin_session');

        const { passwordHash: _, ...userWithoutPassword } = user;

        return NextResponse.json({ user: userWithoutPassword }, { status: 200 });
    } catch (error) {
        console.error('Login error:', error);
        return NextResponse.json(
            { message: 'Internal server error' },
            { status: 500 }
        );
    }
}
