
'use client';

import { useState, useEffect } from 'react';
import { Upload, Save, Store, Share2, Search, Sliders, Trash2, Plus, Image, MapPin } from 'lucide-react';
import ImagePicker from '@/components/admin/ImagePicker';
import BannerEditor, { BannerSlide } from '@/components/admin/BannerEditor';
import IconPicker from '@/components/admin/IconPicker';
import ListEditor from '@/components/admin/ListEditor';
import { DEFAULT_CATEGORIES } from '@/lib/defaultCategories';

interface Settings {
    siteName: string;
    siteDescription: string;
    logo: string;
    logoWidth: number;
    logoHeight: number;
    logoType: 'image' | 'svg';
    logoSvg: string;
    contactEmail: string;
    contactPhone: string;
    address: string;
    heroTitle: string;
    heroSubtitle: string;
    heroImage: string;
    currency: string;
    shippingFee: number;
    contactPhones: string[]; // Changed to Array
    contactEmails: string[]; // Changed to Array
    addressLines: string[];  // Changed to Array
    openingHours: any[];     // Changed to Array
    mapUrl: string;
    // Social
    facebookUrl: string;
    instagramUrl: string;
    twitterUrl: string;
    tiktokUrl: string;
    youtubeUrl: string;
    // SEO
    metaTitle: string;
    metaDescription: string;
    // Store
    taxRate: number;
    freeShippingThreshold: number | null;
    maintenanceMode: boolean;
    banners: string; // Keep as string for now
    promoBanners: string; // New field for side-by-side banners
    featuredCategories: string; // Keep as string
}

export default function SettingsPage() {
    const [settings, setSettings] = useState<Settings>({
        siteName: '',
        siteDescription: '',
        logo: '',
        logoWidth: 40,
        logoHeight: 40,
        logoType: 'image',
        logoSvg: '',
        contactEmail: '',
        contactPhone: '',
        address: '',
        contactPhones: [],
        contactEmails: [],
        addressLines: [],
        openingHours: [],
        mapUrl: '',
        heroTitle: '',
        heroSubtitle: '',
        heroImage: '',
        currency: 'DA',
        shippingFee: 500,
        facebookUrl: '',
        instagramUrl: '',
        twitterUrl: '',
        tiktokUrl: '',
        youtubeUrl: '',
        metaTitle: '',
        metaDescription: '',
        taxRate: 0,
        freeShippingThreshold: null,
        maintenanceMode: false,
        banners: '[]',
        promoBanners: '[]',
        featuredCategories: '[]'
    });

    // ... rest of component
    const [activeTab, setActiveTab] = useState('general');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [promoBannersList, setPromoBannersList] = useState<any[]>([{}, {}]); // Dedicated state

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const res = await fetch('/api/settings');
            const data = await res.json();

            // Helper to safe parse
            const parse = (json: any) => {
                try { return JSON.parse(json || '[]'); } catch { return []; }
            };

            const phones = parse(data.contactPhones);
            const emails = parse(data.contactEmails);
            const addresses = parse(data.addressLines);
            const hours = parse(data.openingHours);

            // Migration: Use legacy fields if new lists are empty
            if (phones.length === 0 && data.contactPhone) phones.push(data.contactPhone);
            if (emails.length === 0 && data.contactEmail) emails.push(data.contactEmail);
            if (addresses.length === 0 && data.address) addresses.push(data.address);

            // Patch banners with IDs if missing (legacy data)
            const banners = parse(data.banners).map((b: any) => ({
                ...b,
                id: b.id || crypto.randomUUID()
            }));

            // Initialize Promo Banners List
            let promos = parse(data.promoBanners);
            if (promos.length === 0) promos = [{}, {}];
            if (promos.length === 1) promos.push({});
            setPromoBannersList(promos.slice(0, 2));

            // Ensure nulls are handled
            setSettings({
                ...data,
                contactPhones: phones,
                contactEmails: emails,
                addressLines: addresses,
                openingHours: hours,
                siteName: data.siteName || '',
                maintenanceMode: !!data.maintenanceMode,
                freeShippingThreshold: data.freeShippingThreshold || '',
                banners: JSON.stringify(banners),
                promoBanners: JSON.stringify(promos.slice(0, 2))
            });
        } catch (error) {
            console.error('Failed to fetch settings', error);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;

        if (type === 'checkbox') {
            const checked = (e.target as HTMLInputElement).checked;
            setSettings(prev => ({ ...prev, [name]: checked }));
        } else {
            setSettings(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files?.[0]) return;

        const file = e.target.files[0];
        const data = new FormData();
        data.append('file', file);

        try {
            const res = await fetch('/api/upload', {
                method: 'POST',
                body: data,
            });

            if (res.ok) {
                const json = await res.json();
                setSettings(prev => ({ ...prev, logo: json.url }));
            } else {
                alert('Upload failed');
            }
        } catch (error) {
            console.error('Upload error', error);
        }
    };

    const handlePromoUpdate = (index: number, field: string, value: any) => {
        const newPromos = [...promoBannersList];
        newPromos[index] = { ...newPromos[index], [field]: value };
        setPromoBannersList(newPromos);
        // Sync to settings string immediately to ensure save picks it up
        setSettings(prev => ({ ...prev, promoBanners: JSON.stringify(newPromos) }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        try {
            // Prepare payload: Stringify arrays back to JSON
            const payload = {
                ...settings,
                contactPhones: JSON.stringify(settings.contactPhones),
                contactEmails: JSON.stringify(settings.contactEmails),
                addressLines: JSON.stringify(settings.addressLines),
                openingHours: JSON.stringify(settings.openingHours),
                // promoBanners is already synced via handlePromoUpdate but let's be safe
                promoBanners: JSON.stringify(promoBannersList)
            };

            const res = await fetch('/api/settings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (res.ok) {
                alert('Settings saved successfully! The page will reload to apply changes.');
                window.location.reload();
            } else {
                alert('Failed to save settings');
            }
        } catch (error) {
            console.error('Error saving settings', error);
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="p-8 text-center">Loading settings...</div>;

    const tabs = [
        { id: 'general', label: 'General', icon: Sliders },
        { id: 'banners', label: 'Banners', icon: Image },
        { id: 'categories', label: 'Categories', icon: Sliders },
        // Contact moved to /admin/contact
        { id: 'socials', label: 'Social Media', icon: Share2 },
        { id: 'seo', label: 'SEO', icon: Search },
    ];

    return (
        <div className="max-w-4xl mx-auto pb-20">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Settings</h1>
            <p className="text-gray-500 mb-8">Manage global configurations for your store.</p>

            <form onSubmit={handleSubmit} className="flex flex-col lg:flex-row gap-8">
                {/* Sidebar Navigation */}
                <div className="w-full lg:w-64 flex-shrink-0">
                    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm sticky top-6">
                        {tabs.map(tab => {
                            const Icon = tab.icon;
                            return (
                                <button
                                    type="button"
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors border-l-4 ${activeTab === tab.id
                                        ? 'border-primary bg-red-50 text-primary'
                                        : 'border-transparent text-gray-600 hover:bg-gray-50'
                                        }`}
                                >
                                    <Icon size={18} />
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Content Area */}
                <div className="flex-1 space-y-6">
                    {activeTab === 'general' && (
                        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-6">
                            <h2 className="text-xl font-bold text-gray-800 border-b pb-4">General Settings</h2>

                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-3">Website Logo</label>
                                <div className="flex items-start gap-6">
                                    <div className="w-32 h-32 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden relative group shrink-0">
                                        {settings.logo ? (
                                            <img src={settings.logo} alt="Logo" className="w-full h-full object-contain p-2" />
                                        ) : (
                                            <span className="text-gray-400 text-xs">No Logo</span>
                                        )}
                                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                            <Upload className="text-white" size={24} />
                                        </div>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleLogoUpload}
                                            className="absolute inset-0 opacity-0 cursor-pointer"
                                        />
                                    </div>
                                    <div className="pt-2 flex-1">
                                        <div className="flex items-center justify-between mb-2">
                                            <h3 className="font-medium text-gray-900">Brand Logo</h3>
                                            <div className="flex bg-gray-100 p-1 rounded-lg">
                                                <button
                                                    type="button"
                                                    onClick={() => setSettings(prev => ({ ...prev, logoType: 'image' }))}
                                                    className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${settings.logoType === 'image' ? 'bg-white shadow text-primary' : 'text-gray-500 hover:text-gray-700'}`}
                                                >
                                                    Image Upload
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setSettings(prev => ({ ...prev, logoType: 'svg' }))}
                                                    className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${settings.logoType === 'svg' ? 'bg-white shadow text-primary' : 'text-gray-500 hover:text-gray-700'}`}
                                                >
                                                    Raw SVG Code
                                                </button>
                                            </div>
                                        </div>

                                        {settings.logoType === 'image' ? (
                                            <>
                                                <p className="text-sm text-gray-500 mt-1 mb-4">Recommended size: High Resolution (SVG/PNG).</p>
                                            </>
                                        ) : (
                                            <div className="mb-4">
                                                <textarea
                                                    name="logoSvg"
                                                    value={settings.logoSvg || ''}
                                                    onChange={handleChange}
                                                    placeholder="<svg ...>...</svg>"
                                                    className="w-full h-32 px-3 py-2 border border-gray-300 rounded text-xs font-mono focus:outline-none focus:border-primary resize-y"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setSettings(prev => ({
                                                        ...prev,
                                                        logoSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" class="w-full h-full"><path fill="#EF4444" d="M12 2L1 7l11 5 11-5-11-5z"/><path fill="#B91C1C" d="M1 17l11 5 11-5v-5l-11 5-11-5v5z"/><path fill="#DC2626" d="M1 12l11 5 11-5v-5l-11 5-11-5v5z"/></svg>`
                                                    }))}
                                                    className="text-xs text-primary hover:underline mt-1 font-bold"
                                                >
                                                    Apply Standard SVG Template
                                                </button>
                                            </div>
                                        )}

                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-xs font-bold text-gray-500 mb-1">Width (px)</label>
                                                <input
                                                    type="number"
                                                    name="logoWidth"
                                                    value={settings.logoWidth || 40}
                                                    onChange={handleChange}
                                                    className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-gray-500 mb-1">Height (px)</label>
                                                <input
                                                    type="number"
                                                    name="logoHeight"
                                                    value={settings.logoHeight || 40}
                                                    onChange={handleChange}
                                                    className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Display Name</label>
                                    <input
                                        type="text"
                                        name="siteName"
                                        value={settings.siteName}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Site Tagline</label>
                                    <input
                                        type="text"
                                        name="siteDescription"
                                        value={settings.siteDescription || ''}
                                        onChange={handleChange}
                                        placeholder="e.g. BEST GAMING GEAR"
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-1">Currency Symbol</label>
                                    <input
                                        type="text"
                                        name="currency"
                                        value={settings.currency}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
                                    />
                                </div>
                            </div>





                            <div className="flex items-center gap-3 p-4 bg-yellow-50 text-yellow-800 rounded-lg border border-yellow-200">
                                <input
                                    type="checkbox"
                                    name="maintenanceMode"
                                    id="maintenanceMode"
                                    checked={settings.maintenanceMode}
                                    onChange={handleChange}
                                    className="w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary"
                                />
                                <label htmlFor="maintenanceMode" className="cursor-pointer">
                                    <span className="font-bold block">Maintenance Mode</span>
                                    <span className="text-sm opacity-80">Enable this to hide the store from public visitors.</span>
                                </label>
                            </div>
                        </div>
                    )}



                    {activeTab === 'categories' && (
                        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-6">
                            <h2 className="text-xl font-bold text-gray-800 border-b pb-4">Featured Subcategories</h2>
                            <p className="text-sm text-gray-500">Manage the subcategories displayed on the homepage with icons.</p>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {(() => {
                                    let categories = [];
                                    try {
                                        const parsed = JSON.parse(settings.featuredCategories || '[]');
                                        if (parsed.length > 0) {
                                            categories = parsed;
                                        } else {
                                            // Pre-fill with defaults for better UX
                                            categories = DEFAULT_CATEGORIES;
                                        }
                                    } catch (e) { categories = [] }

                                    return (
                                        <>
                                            {categories.map((cat: any, index: number) => {
                                                // Create a stable key using index if no id
                                                const key = index;
                                                return (
                                                    <div key={key} className="border border-gray-200 rounded-lg p-4 bg-gray-50 relative group">
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                const newCats = [...categories];
                                                                newCats.splice(index, 1);
                                                                setSettings(prev => ({ ...prev, featuredCategories: JSON.stringify(newCats) }));
                                                            }}
                                                            className="absolute top-2 right-2 p-1 text-red-500 hover:bg-red-50 rounded-full z-10"
                                                            title="Remove Category"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>

                                                        <div className="space-y-3">
                                                            <div>
                                                                <label className="block text-xs font-bold text-gray-500 mb-1">Icon</label>
                                                                <div className="relative z-20">
                                                                    {/* Import IconPicker dynamically to avoid circular dependencies if any, or just use it */}
                                                                    {/* We already imported IconPicker at top */}
                                                                    <div className="relative">
                                                                        <ImagePicker
                                                                            label="Icon Override (Optional Image)"
                                                                            value={cat.imageIcon || ''}
                                                                            onChange={() => { }} // Dummy for now if we wanted image icons, but we want Lucide icons
                                                                        // Actually, let's use the new IconPicker component for Lucide icons
                                                                        />
                                                                        <div className="mt-2">
                                                                            <span className="text-xs font-bold text-gray-500 block mb-1">OR Select Vector Icon</span>
                                                                            <IconPicker
                                                                                value={cat.icon}
                                                                                onChange={(iconName) => {
                                                                                    const newCats = [...categories];
                                                                                    newCats[index].icon = iconName;
                                                                                    setSettings(prev => ({ ...prev, featuredCategories: JSON.stringify(newCats) }));
                                                                                }}
                                                                            />
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            <div>
                                                                <label className="block text-xs font-bold text-gray-500 mb-1">Name</label>
                                                                <input
                                                                    type="text"
                                                                    placeholder="Category Name"
                                                                    value={cat.name}
                                                                    onChange={(e) => {
                                                                        const newCats = [...categories];
                                                                        newCats[index].name = e.target.value;
                                                                        setSettings(prev => ({ ...prev, featuredCategories: JSON.stringify(newCats) }));
                                                                    }}
                                                                    className="w-full px-3 py-2 border rounded-md"
                                                                />
                                                            </div>

                                                            <div>
                                                                <label className="block text-xs font-bold text-gray-500 mb-1">Link</label>
                                                                <input
                                                                    type="text"
                                                                    placeholder="/shop?category=..."
                                                                    value={cat.link}
                                                                    onChange={(e) => {
                                                                        const newCats = [...categories];
                                                                        newCats[index].link = e.target.value;
                                                                        setSettings(prev => ({ ...prev, featuredCategories: JSON.stringify(newCats) }));
                                                                    }}
                                                                    className="w-full px-3 py-2 border rounded-md"
                                                                />
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })}

                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const newCats = [...categories, { name: 'New Category', icon: 'Monitor', link: '/shop' }];
                                                    setSettings(prev => ({ ...prev, featuredCategories: JSON.stringify(newCats) }));
                                                }}
                                                className="h-full min-h-[200px] border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-primary hover:text-primary transition-colors flex flex-col items-center justify-center gap-2"
                                            >
                                                <Plus size={32} />
                                                <span className="font-bold">Add Category</span>
                                            </button>
                                        </>
                                    );
                                })()}
                            </div>
                        </div>
                    )}



                    {activeTab === 'socials' && (
                        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-6">
                            <h2 className="text-xl font-bold text-gray-800 border-b pb-4">Social Media Links</h2>
                            <p className="text-sm text-gray-500">Links to your social media profiles. Leave empty to hide.</p>

                            <div className="space-y-4">
                                {['facebook', 'instagram', 'twitter', 'tiktok', 'youtube'].map(social => (
                                    <div key={social}>
                                        <label className="block text-sm font-bold text-gray-700 mb-1 capitalize">{social}</label>
                                        <input
                                            type="url"
                                            name={`${social}Url`}
                                            value={(settings as any)[`${social}Url`] || ''}
                                            onChange={handleChange}
                                            placeholder={`https://${social}.com/...`}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {activeTab === 'seo' && (
                        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-6">
                            <h2 className="text-xl font-bold text-gray-800 border-b pb-4">SEO Configuration</h2>

                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Meta Title (Global)</label>
                                <input
                                    type="text"
                                    name="metaTitle"
                                    value={settings.metaTitle || ''}
                                    onChange={handleChange}
                                    placeholder="e.g. Best Gaming Gear Store in Algeria"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
                                />
                                <p className="text-xs text-gray-500 mt-1">Default title suffix for all pages.</p>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">Meta Description (Global)</label>
                                <textarea
                                    name="metaDescription"
                                    value={settings.metaDescription || ''}
                                    onChange={handleChange}
                                    rows={3}
                                    placeholder="A brief description of your store for search engines..."
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
                                />
                            </div>
                        </div>
                    )}

                    {activeTab === 'banners' && (
                        <div className="space-y-8">
                            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                                <h2 className="text-xl font-bold text-gray-800 border-b pb-4 mb-6">Homepage Hero Slider</h2>
                                <BannerEditor
                                    banners={(() => {
                                        try {
                                            return JSON.parse(settings.banners || '[]');
                                        } catch { return []; }
                                    })()}
                                    onChange={(newBanners) => setSettings((prev: Settings) => ({ ...prev, banners: JSON.stringify(newBanners) }))}
                                />
                            </div>

                            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                                <h2 className="text-xl font-bold text-gray-800 border-b pb-4 mb-6">Side-by-Side Promo Banners</h2>
                                <p className="text-sm text-gray-500 mb-6">Two banners displayed side-by-side below the hero slider.</p>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {promoBannersList.map((promo, index) => (
                                        <div key={index} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                                            <h3 className="font-bold text-gray-700 mb-3 uppercase">Promo Banner {index + 1}</h3>
                                            <div className="space-y-4">
                                                <ImagePicker
                                                    label="Background Image"
                                                    value={promo.image || ''}
                                                    onChange={(url) => handlePromoUpdate(index, 'image', Array.isArray(url) ? url[0] : url)}
                                                />
                                                <div className="space-y-2">
                                                    <input
                                                        type="text"
                                                        placeholder="Title (e.g. COMFORT ZONE)"
                                                        value={promo.title || ''}
                                                        onChange={(e) => handlePromoUpdate(index, 'title', e.target.value)}
                                                        className="w-full px-3 py-2 border rounded-md text-sm"
                                                    />
                                                    <input
                                                        type="text"
                                                        placeholder="Subtitle (e.g. Premium Chairs)"
                                                        value={promo.subtitle || ''}
                                                        onChange={(e) => handlePromoUpdate(index, 'subtitle', e.target.value)}
                                                        className="w-full px-3 py-2 border rounded-md text-sm"
                                                    />
                                                    <input
                                                        type="text"
                                                        placeholder="Link URL"
                                                        value={promo.link || ''}
                                                        onChange={(e) => handlePromoUpdate(index, 'link', e.target.value)}
                                                        className="w-full px-3 py-2 border rounded-md text-sm"
                                                    />
                                                    <input
                                                        type="text"
                                                        placeholder="Button Text (e.g. SHOP NOW)"
                                                        value={promo.buttonText || ''}
                                                        onChange={(e) => handlePromoUpdate(index, 'buttonText', e.target.value)}
                                                        className="w-full px-3 py-2 border rounded-md text-sm"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="flex justify-end pt-4">
                        <button
                            type="submit"
                            disabled={saving}
                            className="bg-primary text-white px-8 py-3 rounded-lg hover:bg-red-700 font-bold text-lg flex items-center gap-2 disabled:opacity-50 shadow-lg shadow-primary/30 transition-all hover:-translate-y-1"
                        >
                            <Save size={20} />
                            {saving ? 'Saving...' : 'Save Settings'}
                        </button>
                    </div>
                </div>
            </form >
        </div >
    );
}
