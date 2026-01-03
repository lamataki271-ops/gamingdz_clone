'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

export default function AnalyticsTracker() {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const lastTracked = useRef<string>('');

    useEffect(() => {
        // Construct full URL path
        const url = pathname + (searchParams?.toString() ? `?${searchParams.toString()}` : '');

        // Prevent duplicate tracking of the exact same path in short succession (e.g. strict mode or re-renders)
        if (lastTracked.current === url) return;

        // Debounce slightly to handle rapid clicks
        const timeoutId = setTimeout(() => {
            lastTracked.current = url;

            fetch('/api/analytics/track', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    page: url,
                    userAgent: navigator.userAgent
                }),
            }).catch(err => console.error('Tracking failed', err));
        }, 500);

        return () => clearTimeout(timeoutId);
    }, [pathname, searchParams]);

    return null; // This component doesn't render anything
}
