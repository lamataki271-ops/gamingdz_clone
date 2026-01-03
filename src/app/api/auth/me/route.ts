import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

import { verifySession } from '@/lib/auth';

export async function GET() {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('auth_session');

    if (!sessionCookie) {
        return NextResponse.json({ user: null });
    }

    try {
        const session = await verifySession(sessionCookie.value);
        return NextResponse.json({ user: session });
    } catch (e) {
        return NextResponse.json({ user: null });
    }
}
