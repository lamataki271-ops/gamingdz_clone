'use client';

import { useState, useEffect } from 'react';
import { Save, MapPin, Phone, Mail, Clock, Trash2 } from 'lucide-react';
import ListEditor from '@/components/admin/ListEditor';

interface ContactSettings {
    contactPhones: string[];
    contactEmails: string[];
    addressLines: string[];
    openingHours: any[];
    mapUrl: string;
}

export default function ContactSettingsPage() {
    const [settings, setSettings] = useState<ContactSettings>({
        contactPhones: [],
        contactEmails: [],
        addressLines: [],
        openingHours: [],
        mapUrl: '',
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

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

            setSettings({
                contactPhones: phones,
                contactEmails: emails,
                addressLines: addresses,
                openingHours: hours,
                mapUrl: data.mapUrl || '',
            });
        } catch (error) {
            console.error('Failed to fetch settings', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        try {
            // Need to fetch current settings first to avoid overwriting other fields
            // OR use a PATCH endpoint if available. Since we use a monolithic update,
            // we'll fetch, merge, and save.
            // ACTUALLY: The previous implementation updated EVERYTHING. 
            // We should be careful. Ideally the API supports partial updates,
            // but the current RAW SQL update expects ALL fields.
            // Strategy: Fetch latest full settings, merge our changes, then save.

            const currentRes = await fetch('/api/settings');
            const currentData = await currentRes.json();

            const payload = {
                ...currentData,
                contactPhones: JSON.stringify(settings.contactPhones),
                contactEmails: JSON.stringify(settings.contactEmails),
                addressLines: JSON.stringify(settings.addressLines),
                openingHours: JSON.stringify(settings.openingHours),
                mapUrl: settings.mapUrl,
            };

            const res = await fetch('/api/settings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (res.ok) {
                alert('Contact settings saved successfully!');
                // No reload needed if we handle state correctly, but reload is safer for sync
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

    if (loading) return <div className="p-8 text-center">Loading contact settings...</div>;

    return (
        <div className="max-w-4xl mx-auto pb-20">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Contact & Location</h1>
            <p className="text-gray-500 mb-8">Manage your store's contact information and physical location.</p>

            <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl border border-gray-200 shadow-sm space-y-8">

                {/* Save Button Sticky Header (Optional) or just bottom */}
                <div className="flex justify-end">
                    <button
                        type="submit"
                        disabled={saving}
                        className="flex items-center gap-2 px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50 transition-colors font-bold shadow-lg shadow-primary/30"
                    >
                        <Save size={20} />
                        {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>

                {/* Addresses */}
                <div className="border-t pt-6 first:border-0 first:pt-0">
                    <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                        <MapPin className="text-primary" size={20} /> Physical Address
                    </h3>
                    <ListEditor
                        label="Address Lines"
                        items={settings.addressLines}
                        onChange={(items) => setSettings(prev => ({ ...prev, addressLines: items }))}
                        placeholder="e.g. 123 Gaming Street, Algiers"
                    />
                    <p className="text-xs text-gray-500 mt-1">Add multiple lines for detailed address.</p>
                </div>

                {/* Phones & Emails */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t pt-6">
                    <div>
                        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <Phone className="text-primary" size={20} /> Phone Numbers
                        </h3>
                        <ListEditor
                            label=""
                            items={settings.contactPhones}
                            onChange={(items) => setSettings(prev => ({ ...prev, contactPhones: items }))}
                            placeholder="e.g. +213 555 00 00 00"
                        />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <Mail className="text-primary" size={20} /> Email Addresses
                        </h3>
                        <ListEditor
                            label=""
                            items={settings.contactEmails}
                            onChange={(items) => setSettings(prev => ({ ...prev, contactEmails: items }))}
                            placeholder="e.g. support@gamingdz.com"
                        />
                    </div>
                </div>

                {/* Opening Hours */}
                <div className="border-t pt-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                            <Clock className="text-primary" size={20} /> Opening Hours
                        </h3>
                        <button
                            type="button"
                            onClick={() => {
                                const newHours = [...settings.openingHours, { day: 'Mon - Fri', time: '9:00 AM - 6:00 PM' }];
                                setSettings(prev => ({ ...prev, openingHours: newHours }));
                            }}
                            className="text-primary text-sm font-bold hover:underline"
                        >
                            + Add Hours
                        </button>
                    </div>
                    <div className="space-y-3">
                        {settings.openingHours.length === 0 ? (
                            <div className="text-gray-400 text-sm italic">No opening hours defined.</div>
                        ) : (
                            settings.openingHours.map((item: any, index: number) => (
                                <div key={index} className="flex gap-4 items-center bg-gray-50 p-3 rounded-lg border border-gray-100">
                                    <input
                                        type="text"
                                        placeholder="Days (e.g. Sat - Thu)"
                                        value={item.day}
                                        onChange={(e) => {
                                            const newHours = [...settings.openingHours];
                                            newHours[index].day = e.target.value;
                                            setSettings(prev => ({ ...prev, openingHours: newHours }));
                                        }}
                                        className="flex-1 px-3 py-2 border border-gray-300 rounded text-sm"
                                    />
                                    <input
                                        type="text"
                                        placeholder="Time (e.g. 09:00 - 20:00)"
                                        value={item.time}
                                        onChange={(e) => {
                                            const newHours = [...settings.openingHours];
                                            newHours[index].time = e.target.value;
                                            setSettings(prev => ({ ...prev, openingHours: newHours }));
                                        }}
                                        className="flex-1 px-3 py-2 border border-gray-300 rounded text-sm"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const newHours = [...settings.openingHours];
                                            newHours.splice(index, 1);
                                            setSettings(prev => ({ ...prev, openingHours: newHours }));
                                        }}
                                        className="text-red-500 hover:text-red-700 p-2"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Map URL */}
                <div className="border-t pt-6">
                    <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                        <MapPin className="text-primary" size={20} /> Map Configuration
                    </h3>

                    <label className="block text-sm font-bold text-gray-700 mb-1">Google Map Embed URL</label>
                    <input
                        type="text"
                        name="mapUrl"
                        value={settings.mapUrl || ''}
                        onChange={(e) => setSettings(prev => ({ ...prev, mapUrl: e.target.value }))}
                        placeholder="https://www.google.com/maps/embed?pb=..."
                        className={`w-full px-4 py-2 border rounded-lg focus:outline-none text-sm font-mono ${settings.mapUrl && !settings.mapUrl.includes('embed')
                                ? 'border-red-300 focus:border-red-500 bg-red-50 text-red-700'
                                : 'border-gray-300 focus:border-primary'
                            }`}
                    />

                    {/* Validation Warning */}
                    {settings.mapUrl && !settings.mapUrl.includes('embed') && (
                        <div className="mt-2 text-xs text-red-600 flex items-start gap-1 font-medium bg-red-50 p-2 rounded">
                            <span className="text-lg leading-none">⚠️</span>
                            <div>
                                This looks like a <b>Share Link</b>, which won't work.
                                <br />Please click "Share" → "Embed a map" on Google Maps and copy the <code>src="..."</code> link.
                            </div>
                        </div>
                    )}

                    {!settings.mapUrl && (
                        <p className="text-xs text-gray-500 mt-1">Paste the "Embed a map" HTML source URL here.</p>
                    )}

                    {/* Map Preview */}
                    <div className="mt-4 bg-gray-100 rounded-lg overflow-hidden h-64 relative border border-gray-300">
                        {settings.mapUrl && settings.mapUrl.includes('embed') ? (
                            <iframe
                                src={settings.mapUrl}
                                width="100%"
                                height="100%"
                                style={{ border: 0 }}
                                allowFullScreen
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                            />
                        ) : (
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400 text-sm p-4 text-center">
                                <MapPin size={32} className="mb-2 opacity-20" />
                                {settings.mapUrl ? 'Invalid Map URL' : 'Map preview will appear here'}
                            </div>
                        )}
                    </div>
                </div>
            </form>
        </div>
    );
}
