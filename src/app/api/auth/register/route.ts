import { NextResponse } from 'next/server';
import { addUser, findUserByEmail, User, getUsers, createNotification } from '@/lib/db';
import { signSession } from '@/lib/auth';
import { hashPassword } from '@/lib/password';
import { cookies } from 'next/headers';
import { RegisterSchema } from '@/lib/schema';

export async function POST(request: Request) {
    try {
        const body = await request.json();

        // Validate input
        const result = RegisterSchema.safeParse(body);
        if (!result.success) {
            return NextResponse.json(
                { message: 'Invalid input', errors: result.error.flatten() },
                { status: 400 }
            );
        }

        const { name, email, password } = result.data;

        const existingUser = await findUserByEmail(email);
        if (existingUser) {
            return NextResponse.json(
                { message: 'User already exists' },
                { status: 409 }
            );
        }

        const passwordHash = await hashPassword(password);

        // Determine role (first user is admin)
        const allUsers = await getUsers();
        const isFirstUser = allUsers.length === 0;
        const role = isFirstUser ? 'admin' : 'client';

        const newUser: User = {
            id: crypto.randomUUID(),
            name,
            email,
            passwordHash,
            role,
            createdAt: new Date().toISOString(),
        };

        // Save user to database
        await addUser(newUser);

        // Send notification
        await createNotification(
            'user',
            'New User Registered',
            `User ${name} (${email}) has joined the site.`,
            '/admin/users'
        );

        // Create signed session
        const sessionPayload = {
            id: newUser.id,
            email: newUser.email,
            role: newUser.role,
            name: newUser.name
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

        const { passwordHash: _, ...userWithoutPassword } = newUser;

        return NextResponse.json({ user: userWithoutPassword }, { status: 201 });
    } catch (error) {
        console.error('Registration error:', error);
        return NextResponse.json(
            { message: 'Internal server error' },
            { status: 500 }
        );
    }
}
