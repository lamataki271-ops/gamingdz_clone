'use client';

import { useState } from 'react';
import { iconMap } from '@/lib/icons';

interface IconPickerProps {
    value: string;
    onChange: (iconName: string) => void;
}

const SUPPORTED_ICONS = iconMap;

export default function IconPicker({ value, onChange }: IconPickerProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState('');

    const filteredIcons = Object.keys(SUPPORTED_ICONS).filter(name =>
        name.toLowerCase().includes(search.toLowerCase())
    );

    const SelectedIcon = SUPPORTED_ICONS[value] || SUPPORTED_ICONS['Monitor'];

    return (
        <div className="relative">
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-3 px-4 py-2 border border-gray-300 rounded-lg hover:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white w-full text-left"
            >
                <div className="p-2 bg-gray-100 rounded-md">
                    <SelectedIcon size={20} />
                </div>
                <span className="flex-1 font-medium">{value || 'Select Icon'}</span>
            </button>

            {isOpen && (
                <div className="absolute z-50 top-full mt-2 left-0 w-full bg-white border border-gray-200 rounded-xl shadow-xl p-4 max-h-80 overflow-y-auto">
                    <input
                        type="text"
                        placeholder="Search icons..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md mb-4 focus:border-primary focus:outline-none"
                        autoFocus
                    />

                    <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                        {filteredIcons.map((name) => {
                            const Icon = SUPPORTED_ICONS[name];
                            return (
                                <button
                                    key={name}
                                    type="button"
                                    onClick={() => {
                                        onChange(name);
                                        setIsOpen(false);
                                    }}
                                    className={`p-3 rounded-lg flex flex-col items-center justify-center gap-2 hover:bg-gray-100 transition-colors ${value === name ? 'bg-primary/10 text-primary ring-1 ring-primary' : 'text-gray-600'}`}
                                    title={name}
                                >
                                    <Icon size={24} />
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            {isOpen && (
                <div
                    className="fixed inset-0 z-40"
                    onClick={() => setIsOpen(false)}
                />
            )}
        </div>
    );
}
