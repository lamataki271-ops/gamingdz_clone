import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifySession } from '@/lib/auth';

export async function middleware(request: NextRequest) {
    const isAdminPath = request.nextUrl.pathname.startsWith('/admin');
    const isLoginPath = request.nextUrl.pathname === '/admin/login';
    const sessionCookie = request.cookies.get('auth_session')?.value;

    if (isAdminPath) {
        // Verify session locally
        const payload = sessionCookie ? await verifySession(sessionCookie) : null;
        const isAdmin = payload?.role === 'admin';

        if (isLoginPath) {
            if (isAdmin) {
                return NextResponse.redirect(new URL('/admin', request.url));
            }
        } else {
            if (!isAdmin) {
                return NextResponse.redirect(new URL('/admin/login', request.url));
            }
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: '/admin/:path*',
};
