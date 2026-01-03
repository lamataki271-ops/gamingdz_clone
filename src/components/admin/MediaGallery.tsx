'use client';

import { useState, useEffect, useRef } from 'react';
import { Upload, Trash2, X, Check, Image as ImageIcon, Loader2 } from 'lucide-react';

interface MediaFile {
    name: string;
    url: string;
    size: number;
    createdAt: string;
}

interface MediaGalleryProps {
    onSelect?: (url: string | string[]) => void;
    selectedUrl?: string | string[]; // Can be string or array
    multiple?: boolean;
}

export default function MediaGallery({ onSelect, selectedUrl, multiple = false }: MediaGalleryProps) {
    const [files, setFiles] = useState<MediaFile[]>([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState('');
    const [selectedFiles, setSelectedFiles] = useState<string[]>([]); // For internal multi-select state
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Sync internal state with props
    useEffect(() => {
        if (multiple && Array.isArray(selectedUrl)) {
            setSelectedFiles(selectedUrl);
        }
    }, [selectedUrl, multiple]);

    const handleSelectResult = () => {
        if (onSelect) {
            onSelect(selectedFiles);
        }
    };

    const fetchFiles = async () => {
        try {
            const res = await fetch('/api/media');
            if (!res.ok) throw new Error('Failed to fetch media');
            const data = await res.json();
            setFiles(data);
        } catch (err) {
            console.error(err);
            setError('Failed to load media library');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFiles();
    }, []);

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Basic client-side validation
        if (file.size > 6 * 1024 * 1024) {
            alert('File size exceeds 6MB limit');
            return;
        }

        setUploading(true);
        setError('');

        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await fetch('/api/media', {
                method: 'POST',
                body: formData,
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Upload failed');
            }

            // Refresh list
            await fetchFiles();

            // If in selection mode, auto-select the new file
            if (onSelect) {
                onSelect(data.url);
            }

        } catch (err: any) {
            setError(err.message || 'Upload failed');
        } finally {
            setUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const handleDelete = async (filename: string, e: React.MouseEvent) => {
        e.stopPropagation(); // Prevent selection when clicking delete
        if (!confirm('Are you sure you want to delete this image?')) return;

        try {
            const res = await fetch('/api/media', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ filename }),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || 'Delete failed');
            }

            setFiles(files.filter(f => f.name !== filename));
        } catch (err: any) {
            alert(err.message);
        }
    };

    const formatSize = (bytes: number) => {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                    <ImageIcon className="text-primary" />
                    Media Library
                </h2>
                <div className="flex gap-4">
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleUpload}
                        className="hidden"
                        accept="image/png, image/jpeg, image/webp"
                    />
                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploading}
                        className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
                    >
                        {uploading ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                            <Upload className="w-5 h-5" />
                        )}
                        Upload Image
                    </button>
                </div>
            </div>

            {error && (
                <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm">
                    {error}
                </div>
            )}

            {loading ? (
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {[1, 2, 3, 4, 5].map((i) => (
                        <div key={i} className="aspect-square bg-gray-100 rounded-xl animate-pulse" />
                    ))}
                </div>
            ) : files.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-xl border-dashed border-2 border-gray-200">
                    <ImageIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">No images uploaded yet</p>
                </div>
            ) : (
                <div className="flex flex-col gap-4">
                    {multiple && (
                        <div className="flex justify-between items-center bg-blue-50 p-4 rounded-xl border border-blue-100">
                            <span className="text-blue-700 font-medium">{selectedFiles.length} images selected</span>
                            <button
                                type="button"
                                onClick={handleSelectResult}
                                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors font-semibold"
                            >
                                Confirm Selection
                            </button>
                        </div>
                    )}

                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                        {files.map((file) => {
                            const isSelected = multiple
                                ? selectedFiles.includes(file.url)
                                : selectedUrl === file.url;

                            return (
                                <div
                                    key={file.name}
                                    onClick={() => {
                                        if (multiple) {
                                            if (selectedFiles.includes(file.url)) {
                                                setSelectedFiles(prev => prev.filter(u => u !== file.url));
                                            } else {
                                                setSelectedFiles(prev => [...prev, file.url]);
                                            }
                                        } else if (onSelect) {
                                            onSelect(file.url);
                                        }
                                    }}
                                    className={`group relative aspect-square rounded-xl overflow-hidden border-2 cursor-pointer transition-all ${isSelected
                                        ? 'border-primary ring-2 ring-primary/20'
                                        : 'border-transparent hover:border-gray-300'
                                        }`}
                                >
                                    <img
                                        src={file.url}
                                        alt={file.name}
                                        className="w-full h-full object-cover"
                                    />

                                    {/* Overlay */}
                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3">
                                        <div className="text-white text-xs truncate mb-1">
                                            {formatSize(file.size)}
                                        </div>
                                        <button
                                            type="button"
                                            onClick={(e) => handleDelete(file.name, e)}
                                            className="self-end p-2 bg-red-500/80 hover:bg-red-500 text-white rounded-lg transition-colors"
                                            title="Delete"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>

                                    {/* Selection Indicator */}
                                    {isSelected && (
                                        <div className="absolute top-2 right-2 bg-primary text-white p-1 rounded-full shadow-lg">
                                            <Check className="w-4 h-4" />
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}
