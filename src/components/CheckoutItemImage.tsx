'use client';

import { useState } from 'react';

export default function CheckoutItemImage({ src, alt }: { src: string; alt: string }) {
    return (
        <img
            src={src}
            alt={alt}
            className="w-full h-full object-contain"
            onError={(e) => { (e.target as HTMLImageElement).src = 'https://placehold.co/50x50?text=IMG' }}
        />
    );
}
