'use client';

import { useState, useEffect } from 'react';
import { MapPin, Phone, Mail, Clock, Send, Loader2, CheckCircle, AlertCircle } from 'lucide-react';

export default function ContactPage() {
    const [settings, setSettings] = useState<any>(null);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        message: '',
        _honey: '' // Honeypot field
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState('');

    useEffect(() => {
        fetch('/api/settings')
            .then(res => res.json())
            .then(data => setSettings(data))
            .catch(err => console.error(err));
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setStatus('idle');
        setErrorMessage('');

        try {
            const res = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (res.ok) {
                setStatus('success');
                setFormData({ name: '', email: '', subject: '', message: '', _honey: '' });
            } else {
                const data = await res.json();
                setStatus('error');
                setErrorMessage(data.error || 'Failed to send message.');
            }
        } catch (error) {
            setStatus('error');
            setErrorMessage('Something went wrong. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    // Helper to parse JSON fields safely
    const parseList = (json: string) => {
        try { return JSON.parse(json || '[]'); } catch { return []; }
    };

    const contactPhones = parseList(settings?.contactPhones);
    const contactEmails = parseList(settings?.contactEmails);
    const addressLines = parseList(settings?.addressLines);
    const openingHours = parseList(settings?.openingHours);

    // Fallbacks if lists are empty (Legacy or Defaults)
    const displayPhones = contactPhones.length > 0 ? contactPhones : (settings?.contactPhone ? [settings.contactPhone] : ['+213 550 00 00 00']);
    const displayEmails = contactEmails.length > 0 ? contactEmails : (settings?.contactEmail ? [settings.contactEmail] : ['contact@gamingdz.com']);
    const displayAddress = addressLines.length > 0 ? addressLines : (settings?.address ? [settings.address] : ['123 Gaming Street, Algiers, Algeria']);

    return (
        <div className="bg-white py-12">
            <div className="container mx-auto px-4">
                {/* Header */}
                <div className="text-center mb-16">
                    <h1 className="text-4xl font-bold mb-4 uppercase relative inline-block">
                        Contact Us
                        <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-1/2 h-1 bg-primary"></span>
                    </h1>
                    <p className="text-gray-500 max-w-2xl mx-auto">
                        Have a question or need assistance? We're here to help! Reach out to us via phone, email, or visit our store.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
                    {/* Contact Info */}
                    <div className="space-y-8">
                        <h2 className="text-2xl font-bold mb-6">Get In Touch</h2>

                        <div className="flex items-start gap-4">
                            <div className="bg-primary/10 p-4 rounded-full text-primary">
                                <MapPin size={24} />
                            </div>
                            <div>
                                <h3 className="font-bold text-lg mb-1">Our Location</h3>
                                {displayAddress.map((line: string, i: number) => (
                                    <p key={i} className="text-gray-600">{line}</p>
                                ))}
                            </div>
                        </div>

                        <div className="flex items-start gap-4">
                            <div className="bg-primary/10 p-4 rounded-full text-primary">
                                <Phone size={24} />
                            </div>
                            <div>
                                <h3 className="font-bold text-lg mb-1">Phone Number</h3>
                                {displayPhones.map((phone: string, i: number) => (
                                    <p key={i} className="text-gray-600">{phone}</p>
                                ))}
                            </div>
                        </div>

                        <div className="flex items-start gap-4">
                            <div className="bg-primary/10 p-4 rounded-full text-primary">
                                <Mail size={24} />
                            </div>
                            <div>
                                <h3 className="font-bold text-lg mb-1">Email Address</h3>
                                {displayEmails.map((email: string, i: number) => (
                                    <p key={i} className="text-gray-600">{email}</p>
                                ))}
                            </div>
                        </div>

                        <div className="flex items-start gap-4">
                            <div className="bg-primary/10 p-4 rounded-full text-primary">
                                <Clock size={24} />
                            </div>
                            <div>
                                <h3 className="font-bold text-lg mb-1">Opening Hours</h3>
                                {openingHours.length > 0 ? (
                                    openingHours.map((h: any, i: number) => (
                                        <p key={i} className="text-gray-600">
                                            <span className="font-medium mr-2">{h.day}:</span>
                                            {h.time}
                                        </p>
                                    ))
                                ) : (
                                    <>
                                        <p className="text-gray-600">Sat - Thu: 09:00 AM - 08:00 PM</p>
                                        <p className="text-gray-600">Friday: Closed</p>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Contact Form */}
                    <div className="bg-gray-50 p-8 rounded-lg border border-gray-200">
                        <h2 className="text-2xl font-bold mb-6">Send Us a Message</h2>
                        {status === 'success' ? (
                            <div className="text-center py-12">
                                <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                                <h3 className="text-xl font-bold text-gray-900 mb-2">Message Sent!</h3>
                                <p className="text-gray-500">We will get back to you as soon as possible.</p>
                                <button onClick={() => setStatus('idle')} className="mt-6 text-primary font-bold hover:underline">Send another message</button>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-6">
                                {/* Honeypot Field (Hidden) */}
                                <input
                                    type="text"
                                    name="_honey"
                                    value={formData._honey}
                                    onChange={handleChange}
                                    className="hidden"
                                    autoComplete="off"
                                />

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-bold mb-2">Your Name</label>
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            required
                                            className="w-full border border-gray-300 rounded px-4 py-3 focus:outline-none focus:border-primary transition-colors"
                                            placeholder="John Doe"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold mb-2">Your Email</label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            required
                                            className="w-full border border-gray-300 rounded px-4 py-3 focus:outline-none focus:border-primary transition-colors"
                                            placeholder="john@example.com"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold mb-2">Subject</label>
                                    <input
                                        type="text"
                                        name="subject"
                                        value={formData.subject}
                                        onChange={handleChange}
                                        className="w-full border border-gray-300 rounded px-4 py-3 focus:outline-none focus:border-primary transition-colors"
                                        placeholder="How can we help?"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold mb-2">Message</label>
                                    <textarea
                                        rows={5}
                                        name="message"
                                        value={formData.message}
                                        onChange={handleChange}
                                        required
                                        className="w-full border border-gray-300 rounded px-4 py-3 focus:outline-none focus:border-primary transition-colors"
                                        placeholder="Write your message here..."
                                    ></textarea>
                                </div>

                                {status === 'error' && (
                                    <div className="bg-red-50 text-red-600 p-3 rounded flex items-center gap-2 text-sm">
                                        <AlertCircle size={16} />
                                        {errorMessage}
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full bg-primary text-white font-bold py-4 rounded hover:bg-red-700 transition-colors flex items-center justify-center gap-2 uppercase disabled:opacity-70 disabled:cursor-not-allowed"
                                >
                                    {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
                                    {isSubmitting ? 'Sending...' : 'Send Message'}
                                </button>
                            </form>
                        )}
                    </div>
                </div>

                {/* Map Integration */}
                <div className="w-full h-96 bg-gray-200 rounded-lg overflow-hidden relative">
                    {settings?.mapUrl ? (
                        <iframe
                            src={settings.mapUrl}
                            width="100%"
                            height="100%"
                            style={{ border: 0 }}
                            allowFullScreen
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                        ></iframe>
                    ) : (
                        <>
                            <img src="https://placehold.co/1920x600/e5e7eb/9ca3af?text=Google+Map+Placeholder" alt="Map" className="w-full h-full object-cover" />
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                <span className="bg-white/80 px-4 py-2 rounded font-bold text-gray-600">Map Integration Required</span>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
