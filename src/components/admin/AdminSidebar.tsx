'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Package, Settings, Image as ImageIcon, LogOut, User, Layers, Box, MapPin, Mail } from 'lucide-react';

const AdminSidebar = () => {
    const pathname = usePathname();

    const links = [
        { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
        { href: '/admin/products', label: 'Products', icon: Package },
        { href: '/admin/orders', label: 'Orders', icon: Box },
        { href: '/admin/inventory', label: 'Inventory', icon: Layers }, // Changed icon to distinguish
        { href: '/admin/collections', label: 'Collections', icon: Package }, // Swapped icon just for variety or keep standard
        { href: '/admin/users', label: 'Users', icon: User },
        { href: '/admin/media', label: 'Media', icon: ImageIcon },
        { href: '/admin/locations', label: 'Locations', icon: MapPin },
        { href: '/admin/messages', label: 'Messages', icon: Mail },
        { href: '/admin/settings', label: 'Settings', icon: Settings },
        { href: '/admin/contact', label: 'Contact Info', icon: MapPin },
    ];

    return (
        <aside className="w-64 bg-gray-900 text-white min-h-screen flex flex-col">
            <div className="p-6 border-b border-gray-800">
                <h1 className="text-2xl font-bold text-primary">AdminPanel</h1>
            </div>

            <nav className="flex-1 p-4 space-y-2">
                {links.map((link) => {
                    const Icon = link.icon;
                    const isActive = pathname === link.href;

                    return (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive
                                ? 'bg-primary text-white'
                                : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                                }`}
                        >
                            <Icon size={20} />
                            <span className="font-medium">{link.label}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-gray-800">
                <Link
                    href="/"
                    className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-400 hover:bg-red-500/10 hover:text-red-500 transition-colors"
                >
                    <LogOut size={20} />
                    <span className="font-medium">Back to Store</span>
                </Link>
            </div>
        </aside>
    );
};

export default AdminSidebar;
