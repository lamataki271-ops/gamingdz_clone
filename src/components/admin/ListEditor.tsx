
// src/components/admin/ListEditor.tsx

import { Plus, X } from 'lucide-react';

interface ListEditorProps {
    items: string[];
    onChange: (items: string[]) => void;
    placeholder?: string;
    label: string;
    type?: string;
}

export default function ListEditor({ items = [], onChange, placeholder, label, type = 'text' }: ListEditorProps) {
    const handleAdd = () => {
        onChange([...items, '']);
    };

    const handleChange = (index: number, value: string) => {
        const newItems = [...items];
        newItems[index] = value;
        onChange(newItems);
    };

    const handleRemove = (index: number) => {
        onChange(items.filter((_, i) => i !== index));
    };

    return (
        <div className="space-y-2">
            <label className="block text-sm font-bold mb-1">{label}</label>
            {items.map((item, index) => (
                <div key={index} className="flex gap-2">
                    <input
                        type={type}
                        value={item}
                        onChange={(e) => handleChange(index, e.target.value)}
                        placeholder={placeholder}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-primary"
                    />
                    <button
                        type="button"
                        onClick={() => handleRemove(index)}
                        className="text-red-500 hover:text-red-700 p-2"
                    >
                        <X size={18} />
                    </button>
                </div>
            ))}
            <button
                type="button"
                onClick={handleAdd}
                className="text-primary text-sm font-bold flex items-center gap-1 hover:underline"
            >
                <Plus size={14} /> Add {label}
            </button>
        </div>
    );
}
