'use client';

import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminHeader from '@/components/admin/AdminHeader';
import { usePathname } from 'next/navigation';
import { NotificationProvider } from '@/context/NotificationContext';

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const isLoginPage = pathname === '/admin/login';

    if (isLoginPage) {
        return <>{children}</>;
    }

    return (
        <div className="flex min-h-screen bg-gray-100 font-sans">
            <AdminSidebar />
            <div className="flex-1 flex flex-col">
                <NotificationProvider>
                    <AdminHeader />
                    <main className="flex-1 p-8 overflow-y-auto">
                        {children}
                    </main>
                </NotificationProvider>
            </div>
        </div>
    );
}
