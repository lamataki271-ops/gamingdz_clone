'use client';

import { Bell, User } from 'lucide-react';
import NotificationCenter from './NotificationCenter';

const AdminHeader = () => {
    return (
        <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-8">
            <h2 className="text-xl font-bold text-gray-800">Overview</h2>

            <div className="flex items-center gap-6">
                <NotificationCenter />

                <div className="flex items-center gap-3 pl-6 border-l border-gray-200">
                    <div className="text-right hidden sm:block">
                        <p className="text-sm font-bold text-gray-900">Admin User</p>
                        <p className="text-xs text-gray-500">Super Admin</p>
                    </div>
                    <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-500">
                        <User size={20} />
                    </div>
                </div>
            </div>
        </header>
    );
};

export default AdminHeader;
