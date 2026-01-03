'use client';

import Link from 'next/link';
import { Facebook, Twitter, Instagram, Youtube, MapPin, Phone, Mail } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function Footer() {
    const [settings, setSettings] = useState<any>(null);

    useEffect(() => {
        fetch('/api/settings')
            .then(res => res.json())
            .then(data => setSettings(data))
            .catch(err => console.error(err));
    }, []);

    // Helper safely parse list or return default
    const getList = (json: string, defaultVal: string[]) => {
        try {
            const parsed = JSON.parse(json || '[]');
            return parsed.length > 0 ? parsed : defaultVal;
        } catch {
            return defaultVal;
        }
    };

    const addresses = getList(settings?.addressLines, ['123 Gaming Street, Algiers, Algeria']);
    const phones = getList(settings?.contactPhones, ['+213 550 00 00 00']);
    const emails = getList(settings?.contactEmails, ['contact@gamingdz.com']);

    return (
        <footer className="bg-footer-bg text-gray-400 pt-16 pb-8">
            <div className="container mx-auto px-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
                    {/* Column 1: About */}
                    <div>
                        <h3 className="text-white text-lg font-bold mb-6 relative inline-block">
                            ABOUT US
                            <span className="absolute bottom-0 left-0 w-1/2 h-0.5 bg-primary"></span>
                        </h3>
                        <p className="mb-6 text-sm leading-relaxed">
                            {settings?.siteDescription || 'GamingDZ is your premier destination for high-end gaming gear. We provide the best components for your dream build.'}
                        </p>
                        <div className="flex gap-4">
                            {settings?.facebookUrl && <Link href={settings.facebookUrl} className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-primary hover:text-white transition-colors"><Facebook size={18} /></Link>}
                            {settings?.twitterUrl && <Link href={settings.twitterUrl} className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-primary hover:text-white transition-colors"><Twitter size={18} /></Link>}
                            {settings?.instagramUrl && <Link href={settings.instagramUrl} className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-primary hover:text-white transition-colors"><Instagram size={18} /></Link>}
                            {settings?.youtubeUrl && <Link href={settings.youtubeUrl} className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-primary hover:text-white transition-colors"><Youtube size={18} /></Link>}
                        </div>
                    </div>

                    {/* Column 2: Information */}
                    <div>
                        <h3 className="text-white text-lg font-bold mb-6 relative inline-block">
                            INFORMATION
                            <span className="absolute bottom-0 left-0 w-1/2 h-0.5 bg-primary"></span>
                        </h3>
                        <ul className="space-y-3 text-sm">
                            <li><Link href="/about" className="hover:text-primary transition-colors">About Us</Link></li>
                            <li><Link href="/delivery" className="hover:text-primary transition-colors">Delivery Information</Link></li>
                            <li><Link href="/privacy" className="hover:text-primary transition-colors">Privacy Policy</Link></li>
                            <li><Link href="/terms" className="hover:text-primary transition-colors">Terms & Conditions</Link></li>
                            <li><Link href="/contact" className="hover:text-primary transition-colors">Contact Us</Link></li>
                        </ul>
                    </div>

                    {/* Column 3: My Account */}
                    <div>
                        <h3 className="text-white text-lg font-bold mb-6 relative inline-block">
                            MY ACCOUNT
                            <span className="absolute bottom-0 left-0 w-1/2 h-0.5 bg-primary"></span>
                        </h3>
                        <ul className="space-y-3 text-sm">
                            <li><Link href="/account" className="hover:text-primary transition-colors">My Account</Link></li>
                            <li><Link href="/account/orders" className="hover:text-primary transition-colors">Order History</Link></li>
                            <li><Link href="/wishlist" className="hover:text-primary transition-colors">Wish List</Link></li>
                            <li><Link href="#" className="hover:text-primary transition-colors">Newsletter</Link></li>
                            <li><Link href="#" className="hover:text-primary transition-colors">Returns</Link></li>
                        </ul>
                    </div>

                    {/* Column 4: Contact Us */}
                    <div>
                        <h3 className="text-white text-lg font-bold mb-6 relative inline-block">
                            CONTACT US
                            <span className="absolute bottom-0 left-0 w-1/2 h-0.5 bg-primary"></span>
                        </h3>
                        <ul className="space-y-4 text-sm">
                            {addresses.map((line: string, i: number) => (
                                <li key={`addr-${i}`} className="flex items-start gap-3">
                                    <MapPin size={18} className="mt-1 text-primary shrink-0" />
                                    <span>{line}</span>
                                </li>
                            ))}
                            {phones.map((p: string, i: number) => (
                                <li key={`ph-${i}`} className="flex items-center gap-3">
                                    <Phone size={18} className="text-primary shrink-0" />
                                    <span>{p}</span>
                                </li>
                            ))}
                            {emails.map((e: string, i: number) => (
                                <li key={`em-${i}`} className="flex items-center gap-3">
                                    <Mail size={18} className="text-primary shrink-0" />
                                    <span>{e}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-sm">© {new Date().getFullYear()} {settings?.siteName || 'GamingDZ'}. All Rights Reserved.</p>
                </div>
            </div>
        </footer>
    );
}
