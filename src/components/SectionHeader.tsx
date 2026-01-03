import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

interface SectionHeaderProps {
    title: string;
    link?: string;
}

export default function SectionHeader({ title, link }: SectionHeaderProps) {
    return (
        <div className="flex justify-between items-end mb-8 border-b border-gray-200 pb-2">
            <h2 className="text-2xl font-bold uppercase relative">
                {title}
                <span className="absolute -bottom-2.5 left-0 w-full h-1 bg-primary"></span>
            </h2>
            {link && (
                <Link href={link} className="text-sm text-gray-500 hover:text-primary flex items-center gap-1 transition-colors">
                    View All <ChevronRight size={14} />
                </Link>
            )}
        </div>
    );
}
