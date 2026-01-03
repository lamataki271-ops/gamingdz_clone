'use client';

import MediaGallery from '@/components/admin/MediaGallery';

export default function MediaPage() {
    return (
        <div className="p-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Media Manager</h1>
                <p className="text-gray-500 mt-2">Manage your uploads and images</p>
            </div>

            <MediaGallery />
        </div>
    );
}
