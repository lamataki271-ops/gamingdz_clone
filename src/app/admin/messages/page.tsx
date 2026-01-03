'use client';

import { useState, useEffect, useRef } from 'react';
import { Mail, Trash2, Search, RefreshCw, Star, Archive, Inbox, CheckSquare, Square, Check, Filter, Loader2 } from 'lucide-react';

interface ContactMessage {
    id: string;
    name: string;
    email: string;
    subject: string | null;
    message: string;
    isRead: boolean;
    createdAt: string;
}

export default function AdminMessagesPage() {
    const [messages, setMessages] = useState<ContactMessage[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const [filter, setFilter] = useState<'all' | 'unread'>('all');
    const [searchTerm, setSearchTerm] = useState('');

    // Polling Ref to track if we received new stuff
    const lastMessageIdRef = useRef<string | null>(null);

    const fetchMessages = async (isPolling = false) => {
        if (!isPolling) setIsLoading(true);
        try {
            const res = await fetch('/api/contact');
            if (res.ok) {
                const data: ContactMessage[] = await res.json();

                // Check for new messages
                if (isPolling && data.length > 0 && lastMessageIdRef.current) {
                    const newestId = data[0].id;
                    if (newestId !== lastMessageIdRef.current) {
                        // New message detected!
                        notifyNewMessage(data[0]);
                    }
                }

                if (data.length > 0) {
                    lastMessageIdRef.current = data[0].id;
                }

                setMessages(data);
            }
        } catch (err) {
            console.error("Failed to load messages");
        } finally {
            if (!isPolling) setIsLoading(false);
        }
    };

    // Initial Load & Permissions
    useEffect(() => {
        fetchMessages();
        // Request Notification Permission
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission();
        }
    }, []);

    // Polling every 3 seconds
    useEffect(() => {
        const interval = setInterval(() => {
            fetchMessages(true);
        }, 3000);

        const onFocus = () => {
            fetchMessages(true);
        };

        window.addEventListener('focus', onFocus);

        return () => {
            clearInterval(interval);
            window.removeEventListener('focus', onFocus);
        };
    }, []);



    const playNotificationSound = () => {
        try {
            // Simple "pop" sound data URI
            const audio = new Audio('data:audio/wav;base64,UklGRl9vT1dAVEfmtAAAAABAAABwAAABAAABAAEA+AAAAAAAAGgAAAAEAAgAAAAAAABAAAAAAgAAAAAAAABAAABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA');
            audio.play().catch(e => console.log("Audio play failed:", e));
        } catch (e) {
            console.error("Audio error:", e);
        }
    };

    const notifyNewMessage = (msg: ContactMessage) => {
        // 1. Play Sound
        playNotificationSound();

        // 2. Browser Notification
        if ('Notification' in window) {
            if (Notification.permission === 'granted') {
                new Notification(`New Inquiry from ${msg.name}`, {
                    body: msg.subject || 'No Subject',
                    icon: '/window.svg' // Use an existing asset
                });
            } else if (Notification.permission !== 'denied') {
                Notification.requestPermission().then(permission => {
                    if (permission === 'granted') {
                        new Notification(`New Inquiry from ${msg.name}`, {
                            body: msg.subject || 'No Subject',
                            icon: '/window.svg'
                        });
                    }
                });
            }
        }
    };

    const requestPermission = () => {
        if ('Notification' in window) {
            Notification.requestPermission().then(permission => {
                if (permission === 'granted') {
                    new Notification("Notifications Enabled!", { body: "You will now receive alerts for new messages." });
                    playNotificationSound();
                }
            });
        }
    };

    const toggleSelect = (id: string) => {
        const newSet = new Set(selectedIds);
        if (newSet.has(id)) {
            newSet.delete(id);
        } else {
            newSet.add(id);
        }
        setSelectedIds(newSet);
    };

    const toggleSelectAll = () => {
        if (selectedIds.size === filteredMessages.length) {
            setSelectedIds(new Set());
        } else {
            setSelectedIds(new Set(filteredMessages.map(m => m.id)));
        }
    };

    const markAs = async (isRead: boolean) => {
        const ids = Array.from(selectedIds);
        if (ids.length === 0) return;

        await fetch('/api/contact', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ids, isRead })
        });

        // Optimistic UI Update
        setMessages(prev => prev.map(m => ids.includes(m.id) ? { ...m, isRead } : m));
        setSelectedIds(new Set());
    };

    // Confirmation State
    const [confirmAction, setConfirmAction] = useState<{
        isOpen: boolean;
        title: string;
        message: string;
        onConfirm: () => Promise<void>;
    }>({
        isOpen: false,
        title: '',
        message: '',
        onConfirm: async () => { },
    });

    const deleteBulk = () => {
        const ids = Array.from(selectedIds);
        if (ids.length === 0) return;

        setConfirmAction({
            isOpen: true,
            title: 'Delete Messages',
            message: `Are you sure you want to delete ${ids.length} selected messages? This cannot be undone.`,
            onConfirm: async () => {
                setIsLoading(true);
                try {
                    const res = await fetch(`/api/contact?id=${ids.join(',')}`, { method: 'DELETE' });
                    if (res.ok) {
                        setMessages(prev => prev.filter(m => !ids.includes(m.id)));
                        setSelectedIds(new Set());
                        if (selectedMessage && ids.includes(selectedMessage.id)) {
                            setSelectedMessage(null);
                        }
                    } else {
                        alert("Failed to delete messages");
                    }
                } catch (error) {
                    console.error("Delete error:", error);
                    alert("Error deleting messages");
                } finally {
                    setIsLoading(false);
                    setConfirmAction(prev => ({ ...prev, isOpen: false }));
                }
            }
        });
    };

    const deleteSingle = (msg: ContactMessage, e?: React.MouseEvent) => {
        if (e) e.stopPropagation();

        setConfirmAction({
            isOpen: true,
            title: 'Delete Message',
            message: "Are you sure you want to delete this message? This cannot be undone.",
            onConfirm: async () => {
                try {
                    const res = await fetch(`/api/contact?id=${msg.id}`, { method: 'DELETE' });
                    if (res.ok) {
                        setMessages(prev => prev.filter(m => m.id !== msg.id));
                        if (selectedIds.has(msg.id)) {
                            const newSet = new Set(selectedIds);
                            newSet.delete(msg.id);
                            setSelectedIds(newSet);
                        }
                        if (selectedMessage?.id === msg.id) {
                            setSelectedMessage(null);
                        }
                    }
                } catch (error) {
                    alert("Failed to delete message");
                } finally {
                    setConfirmAction(prev => ({ ...prev, isOpen: false }));
                }
            }
        });
    };

    // ... (rest of render)

    // In Toolbar:
    // <button onClick={deleteBulk} ... >

    // In Reading Pane:
    // <button onClick={(e) => deleteSingle(selectedMessage, e)} ... >

    const filteredMessages = messages
        .filter(m => {
            if (filter === 'unread') return !m.isRead;
            return true;
        })
        .filter(m =>
            m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            m.subject?.toLowerCase().includes(searchTerm.toLowerCase())
        );

    // Initial Avatar Helper
    const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

    // Time Ago Helper
    const timeAgo = (dateStr: string) => {
        const date = new Date(dateStr);
        const now = new Date();
        const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

        if (seconds < 60) return 'Just now';
        const minutes = Math.floor(seconds / 60);
        if (minutes < 60) return `${minutes}m ago`;
        const hours = Math.floor(minutes / 60);
        if (hours < 24) return `${hours}h ago`;
        return date.toLocaleDateString();
    };

    return (
        <div className="bg-gray-100 min-h-screen p-4 md:p-8 flex flex-col h-screen overflow-hidden">
            <div className="max-w-7xl mx-auto w-full flex-1 flex flex-col bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-200">

                {/* Header Toolbar */}
                <div className="p-4 border-b border-gray-100 bg-white flex justify-between items-center shrink-0">
                    <div className="flex items-center gap-4">
                        <h1 className="text-xl font-bold flex items-center gap-2">
                            <span className="p-2 bg-primary/10 text-primary rounded-lg"><Mail size={20} /></span>
                            Inbox <span className="text-sm font-normal text-gray-500">({messages.filter(m => !m.isRead).length} new)</span>
                        </h1>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="relative hidden md:block">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                            <input
                                type="text"
                                placeholder="Search..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-primary w-64 transition-all"
                            />
                        </div>
                        {/* Notification Permission Button */}
                        {typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default' && (
                            <button
                                onClick={requestPermission}
                                className="p-2 bg-primary/10 text-primary hover:bg-primary/20 rounded-lg transition-colors flex items-center gap-2 text-sm font-bold"
                            >
                                <div className="relative">
                                    <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                                    <Mail size={16} />
                                </div>
                                Enable Alerts
                            </button>
                        )}
                        <button onClick={() => fetchMessages()} className="p-2 hover:bg-gray-100 rounded-lg text-gray-600 transition-colors" title="Refresh">
                            <RefreshCw size={20} className={isLoading ? 'animate-spin' : ''} />
                        </button>
                    </div>
                </div>

                <div className="flex flex-1 overflow-hidden">
                    {/* Sidebar / List View */}
                    <div className={`${selectedMessage ? 'hidden lg:flex' : 'flex'} w-full lg:w-[400px] flex-col border-r border-gray-100 bg-white`}>

                        {/* List Actions */}
                        <div className="p-3 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center text-sm text-gray-600">
                            <div className="flex items-center gap-3">
                                <button onClick={toggleSelectAll} className="hover:bg-white p-1 rounded transition-colors">
                                    {selectedIds.size > 0 && selectedIds.size === filteredMessages.length ? <CheckSquare size={18} className="text-primary" /> : <Square size={18} />}
                                </button>
                                {selectedIds.size > 0 && (
                                    <div className="flex items-center gap-2 animate-in fade-in slide-in-from-left-2">
                                        <span className="font-bold text-gray-900">{selectedIds.size} selected</span>
                                        <div className="h-4 w-px bg-gray-300 mx-2"></div>
                                        <button onClick={() => markAs(true)} className="hover:text-primary transition-colors" title="Mark Read"><Check size={16} /></button>
                                        <button onClick={deleteBulk} className="hover:text-red-500 transition-colors" title="Delete"><Trash2 size={16} /></button>
                                    </div>
                                )}
                            </div>

                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => setFilter('all')}
                                    className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${filter === 'all' ? 'bg-gray-900 text-white' : 'text-gray-500 hover:bg-gray-200'}`}
                                >
                                    All
                                </button>
                                <button
                                    onClick={() => setFilter('unread')}
                                    className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${filter === 'unread' ? 'bg-primary/10 text-primary' : 'text-gray-500 hover:bg-gray-200'}`}
                                >
                                    Unread
                                </button>
                            </div>
                        </div>

                        {/* Scrollable List */}
                        <div className="flex-1 overflow-y-auto">
                            {filteredMessages.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center text-gray-400 p-8 space-y-4">
                                    <Inbox size={48} className="opacity-20" />
                                    <p>No messages found</p>
                                </div>
                            ) : (
                                <div className="divide-y divide-gray-50">
                                    {filteredMessages.map(msg => (
                                        <div
                                            key={msg.id}
                                            onClick={() => {
                                                setSelectedMessage(msg);
                                                if (!msg.isRead) {
                                                    // Optimistically mark as read locally when clicked
                                                    setMessages(prev => prev.map(m => m.id === msg.id ? { ...m, isRead: true } : m));
                                                    // Fire and forget server update
                                                    fetch('/api/contact', {
                                                        method: 'PATCH',
                                                        headers: { 'Content-Type': 'application/json' },
                                                        body: JSON.stringify({ id: msg.id, isRead: true })
                                                    });
                                                }
                                            }}
                                            className={`group p-4 hover:bg-gray-50 cursor-pointer transition-all relative ${selectedMessage?.id === msg.id ? 'bg-blue-50/50' : ''} ${!msg.isRead ? 'bg-white' : 'bg-gray-50/20'}`}
                                        >
                                            <div className="flex gap-3">
                                                <div
                                                    className="pt-1"
                                                    onClick={(e) => { e.stopPropagation(); toggleSelect(msg.id); }}
                                                >
                                                    {selectedIds.has(msg.id) ? (
                                                        <CheckSquare size={20} className="text-primary" />
                                                    ) : (
                                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm text-white shrink-0 shadow-sm ${!msg.isRead ? 'bg-primary' : 'bg-gray-400'}`}>
                                                            {getInitials(msg.name)}
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="flex-1 min-w-0">
                                                    <div className="flex justify-between items-baseline mb-1">
                                                        <h3 className={`text-sm truncate ${!msg.isRead ? 'font-bold text-gray-900' : 'font-medium text-gray-700'}`}>
                                                            {msg.name}
                                                        </h3>
                                                        <span className={`text-[10px] whitespace-nowrap ${!msg.isRead ? 'text-primary font-bold' : 'text-gray-400'}`}>
                                                            {timeAgo(msg.createdAt)}
                                                        </span>
                                                    </div>
                                                    <p className={`text-sm truncate mb-1 ${!msg.isRead ? 'font-semibold text-gray-800' : 'text-gray-600'}`}>
                                                        {msg.subject || '(No Subject)'}
                                                    </p>
                                                    <p className="text-xs text-gray-400 truncate pr-4">
                                                        {msg.message}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Unread Dot */}
                                            {!msg.isRead && (
                                                <div className="absolute right-4 top-1/2 -translate-y-1/2 w-2 h-2 bg-primary rounded-full animate-pulse md:hidden"></div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Main Reading View */}
                    <div className={`${!selectedMessage ? 'hidden lg:flex' : 'flex'} flex-1 flex-col bg-white h-full relative`}>
                        {selectedMessage ? (
                            <>
                                {/* Reading Header */}
                                <div className="p-6 border-b border-gray-100 flex justify-between items-start">
                                    <div className="flex items-start gap-4">
                                        <button className="lg:hidden p-2 -ml-2 text-gray-500" onClick={() => setSelectedMessage(null)}>
                                            <Inbox size={20} className="transform rotate-180" /> {/* Back Icon kind of */}
                                        </button>
                                        <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg text-white shadow-sm ${!selectedMessage.isRead ? 'bg-primary' : 'bg-gray-400'}`}>
                                            {getInitials(selectedMessage.name)}
                                        </div>
                                        <div>
                                            <h2 className="text-xl font-bold text-gray-900 leading-tight">{selectedMessage.subject || 'No Subject'}</h2>
                                            <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 text-sm text-gray-500 mt-1">
                                                <span className="font-semibold text-gray-900">{selectedMessage.name}</span>
                                                <span className="hidden sm:inline">&lt;{selectedMessage.email}&gt;</span>
                                                <span className="hidden sm:inline">•</span>
                                                <span>{new Date(selectedMessage.createdAt).toLocaleString()}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={(e) => deleteSingle(selectedMessage, e)}
                                            className="text-gray-400 hover:text-red-500 p-2 hover:bg-red-50 rounded-lg transition-colors"
                                            title="Delete"
                                        >
                                            <Trash2 size={20} />
                                        </button>
                                    </div>
                                </div>

                                {/* Reading Body */}
                                <div className="flex-1 overflow-y-auto p-8 lg:p-12">
                                    <div className="max-w-3xl mx-auto whitespace-pre-wrap text-gray-800 leading-relaxed text-lg font-light">
                                        {selectedMessage.message}
                                    </div>
                                </div>

                                {/* Reading Footer */}
                                <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify-end gap-3">
                                    <a
                                        href={`mailto:${selectedMessage.email}?subject=Re: ${selectedMessage.subject || 'Inquiry'}`}
                                        className="bg-primary text-white px-8 py-3 rounded-xl font-bold hover:bg-red-700 transition-all flex items-center gap-2 shadow-lg shadow-primary/20"
                                    >
                                        <Mail size={18} /> Reply via Email
                                    </a>
                                </div>
                            </>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-gray-300 bg-gray-50/30">
                                <Mail size={80} className="mb-6 opacity-20" />
                                <p className="text-xl font-medium text-gray-400">Select a message to read</p>
                            </div>
                        )}
                    </div>

                </div>
            </div>
            {/* Confirmation Modal */}
            {confirmAction.isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in">
                    <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 space-y-4 animate-in zoom-in-95">
                        <div className="flex items-center gap-3 text-red-600 mb-2">
                            <div className="p-2 bg-red-100 rounded-full">
                                <Trash2 size={24} />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900">{confirmAction.title}</h3>
                        </div>

                        <p className="text-gray-600">
                            {confirmAction.message}
                        </p>

                        <div className="flex justify-end gap-3 pt-4">
                            <button
                                onClick={() => setConfirmAction(prev => ({ ...prev, isOpen: false }))}
                                className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg font-medium transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmAction.onConfirm}
                                className="px-4 py-2 bg-red-600 text-white hover:bg-red-700 rounded-lg font-bold shadow-lg shadow-red-200 transition-all transform hover:scale-105"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
