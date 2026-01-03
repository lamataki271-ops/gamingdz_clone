'use client';

import { useState } from 'react';
import { Image as ImageIcon, X } from 'lucide-react';
import MediaGallery from './MediaGallery';

interface ImagePickerProps {
    value: string | string[];
    onChange: (url: string | string[]) => void;
    label?: string;
    multiple?: boolean;
    aspectRatio?: 'video' | 'square' | 'portrait' | string;
}

export default function ImagePicker({
    value,
    onChange,
    label = 'Image',
    multiple = false,
    aspectRatio = 'video'
}: ImagePickerProps) {
    const [isOpen, setIsOpen] = useState(false);

    const handleSelect = (url: string | string[]) => {
        onChange(url);
        setIsOpen(false);
    };

    const handleRemove = (indexOrUrl: number | string, e?: React.MouseEvent) => {
        e?.preventDefault();
        e?.stopPropagation();
        if (multiple && Array.isArray(value)) {
            const newValue = [...value];
            newValue.splice(indexOrUrl as number, 1);
            onChange(newValue);
        } else {
            onChange('');
        }
    };

    // Resolve aspect ratio class
    const getAspectClass = () => {
        if (aspectRatio === 'video') return 'aspect-video';
        if (aspectRatio === 'square') return 'aspect-square';
        if (aspectRatio === 'portrait') return 'aspect-[3/4]'; // Standard mobile portrait
        return aspectRatio; // Allow passing custom class if needed
    };

    return (
        <div className="space-y-2">
            <label className="block text-sm font-bold text-gray-700">{label}</label>

            <div className="flex flex-col gap-3">
                {/* Preview Area */}
                {multiple && Array.isArray(value) ? (
                    <div className="grid grid-cols-3 gap-4">
                        {value.map((url, idx) => (
                            <div key={idx} className="relative group aspect-square bg-gray-50 rounded-lg border border-gray-200 overflow-hidden">
                                <img src={url} alt={`Gallery ${idx}`} className="w-full h-full object-cover" />
                                <button
                                    type="button"
                                    onClick={() => handleRemove(idx)}
                                    className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                    <X size={14} />
                                </button>
                            </div>
                        ))}
                        <button
                            type="button"
                            onClick={() => setIsOpen(true)}
                            className="aspect-square bg-gray-50 rounded-lg border-2 border-dashed border-gray-300 flex flex-col items-center justify-center text-gray-400 hover:text-primary hover:border-primary hover:bg-blue-50 transition-all"
                        >
                            <ImageIcon size={24} className="mb-2" />
                            <span className="text-xs font-medium">Add Images</span>
                        </button>
                    </div>
                ) : (
                    <div className={`relative group w-full ${getAspectClass()} min-h-[220px] bg-gray-50 rounded-lg border-2 border-dashed border-gray-300 overflow-hidden flex items-center justify-center transition-all hover:border-gray-400`}>
                        {value && typeof value === 'string' && value ? (
                            <>
                                <img
                                    src={value}
                                    alt="Preview"
                                    className="w-full h-full object-contain"
                                />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setIsOpen(true)}
                                        className="bg-white text-gray-900 px-4 py-2 rounded-lg font-bold text-xs uppercase hover:bg-gray-100 transition-colors"
                                    >
                                        Change
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => onChange('')}
                                        className="bg-red-500 text-white p-2 rounded-lg hover:bg-red-600 transition-colors"
                                    >
                                        <X size={16} />
                                    </button>
                                </div>
                            </>
                        ) : (
                            <div className="text-center p-6 flex flex-col items-center justify-center h-full w-full">
                                <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-3">
                                    <ImageIcon className="w-6 h-6 text-gray-400" />
                                </div>
                                <p className="text-sm font-medium text-gray-900 mb-1">No image selected</p>
                                <p className="text-xs text-gray-500 mb-4">Upload or paste URL below</p>
                                <button
                                    type="button"
                                    onClick={() => setIsOpen(true)}
                                    className="bg-primary text-white px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-primary/90 transition-colors shadow-sm"
                                >
                                    Select Image
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {/* URL Input (Hidden for multiple for now to keep simple) */}
                {!multiple && (
                    <div className="relative">
                        <input
                            type="text"
                            value={value as string}
                            onChange={(e) => onChange(e.target.value)}
                            placeholder="or paste image URL..."
                            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all placeholder:text-gray-400"
                        />
                    </div>
                )}
            </div>

            {/* Modal */}
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200 rounded-none">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden">
                        <div className="p-4 border-b flex justify-between items-center bg-gray-50">
                            <h3 className="font-bold text-lg text-gray-900">
                                {multiple ? 'Select Gallery Images' : 'Select Image'}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setIsOpen(false)}
                                className="p-2 hover:bg-gray-200 rounded-full transition-colors"
                            >
                                <X className="w-5 h-5 text-gray-500" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 bg-gray-100">
                            <MediaGallery
                                onSelect={handleSelect}
                                selectedUrl={value}
                                multiple={multiple}
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
