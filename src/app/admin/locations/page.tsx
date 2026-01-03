'use client';

import { useState, useEffect } from 'react';
import { Upload, FileJson, Check, AlertTriangle, Loader2, MapPin, ChevronDown, ChevronRight, RefreshCw } from 'lucide-react';

interface Wilaya {
    id: number;
    name: string;
    arName?: string;
    shippingPrice?: number;
    deskPrice?: number;
    isFreeShipping?: boolean;
    isDeskFreeShipping?: boolean;
    communes: Commune[];
}

interface Commune {
    id: number;
    name: string;
    arName?: string;
}

export default function LocationsPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState<{ type: 'success' | 'error' | null, message: string }>({ type: null, message: '' });
    const [dragActive, setDragActive] = useState(false);

    // Data Viewer State
    const [locations, setLocations] = useState<Wilaya[]>([]);
    const [isLoadingData, setIsLoadingData] = useState(true);
    const [expandedWilaya, setExpandedWilaya] = useState<number | null>(null);

    const fetchLocations = async () => {
        setIsLoadingData(true);
        try {
            const res = await fetch('/api/locations');
            if (res.ok) {
                const data = await res.json();
                setLocations(data);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setIsLoadingData(false);
        }
    };

    useEffect(() => {
        fetchLocations();
    }, []);

    const updatePrice = async (id: number, price: string, type: 'home' | 'desk') => {
        try {
            await fetch('/api/admin/locations/price', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ wilayaId: id, price, type })
            });

            // Update local state by forcing a re-render mapping
            // Note: defaultValue in input won't change unless we use a controlled component or force a key change. 
            // For now, sticking to defaultValue + local state sync works if we don't need instant input reflection for the SAME field we just typed in (which is fine onBlur).
            // But for "Set Free" button which is external to input, we DO need the input value to update to 0. 
            // The table re-render should handle it if 'key' or state works right. 
            // Let's rely on the state update.
            setLocations(prev => prev.map(w =>
                w.id === id ? { ...w, [type === 'desk' ? 'deskPrice' : 'shippingPrice']: parseFloat(price) } : w
            ));

            // Hack to force input update if set via button (since defaultValue doesn't update on state change without key change)
            // But we don't want to remount the whole list. 
            // The cleanest way is controlled components, but let's see if this works first.
        } catch (e) {
            console.error("Failed to update price", e);
        }
    };

    const toggleFree = async (id: number, isFree: boolean, type: 'home' | 'desk') => {
        try {
            await fetch('/api/admin/locations/price', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ wilayaId: id, isFree, type })
            });

            setLocations(prev => prev.map(w =>
                w.id === id ? { ...w, [type === 'desk' ? 'isDeskFreeShipping' : 'isFreeShipping']: isFree } : w
            ));
        } catch (e) {
            console.error("Failed to toggle free shipping", e);
        }
    };

    const toggleAllFree = async (type: 'home' | 'desk', isFree: boolean) => {


        setIsLoadingData(true);
        try {
            const res = await fetch('/api/admin/locations/bulk-price', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ isFree, type })
            });
            const data = await res.json();
            if (res.ok) {
                alert(data.message); // Simple feedback for now
            } else {
                alert('Failed to update: ' + data.error);
            }
            await fetchLocations();
        } catch (e) {
            console.error(e);
            alert('An error occurred');
        } finally {
            setIsLoadingData(false);
        }
    };

    // ... (rest of code)

    // In render:
    {/* Bulk Actions Toolbar */ }

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const processFile = async (file: File) => {
        setIsLoading(true);
        setStatus({ type: null, message: '' });

        try {
            const text = await file.text();
            const json = JSON.parse(text);

            const res = await fetch('/api/admin/locations/import', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(json)
            });

            const data = await res.json();

            if (!res.ok) throw new Error(data.error || 'Import failed');

            setStatus({ type: 'success', message: data.message });
            fetchLocations(); // Refresh data after import
        } catch (error) {
            console.error(error);
            setStatus({ type: 'error', message: (error as Error).message });
        } finally {
            setIsLoading(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            processFile(e.dataTransfer.files[0]);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            processFile(e.target.files[0]);
        }
    };

    return (
        <div className="p-8 max-w-7xl mx-auto">
            <h1 className="text-3xl font-black mb-2 text-gray-800">Locations Data Manager</h1>
            <p className="text-gray-500 mb-8">Manage Wilayas and Communes data for the checkout process.</p>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Import Section */}
                <div className="space-y-6">
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
                                <FileJson size={24} />
                            </div>
                            <div>
                                <h2 className="font-bold text-lg text-gray-800">Import Data</h2>
                                <p className="text-sm text-gray-500">Upload a JSON file containing Wilayas and Communes.</p>
                            </div>
                        </div>

                        {/* Dropzone */}
                        <div
                            className={`
                                border-2 border-dashed rounded-xl p-12 text-center transition-all
                                ${dragActive ? 'border-primary bg-primary/5 scale-[1.02]' : 'border-gray-300 hover:border-primary hover:bg-gray-50'}
                                ${isLoading ? 'opacity-50 pointer-events-none' : ''}
                            `}
                            onDragEnter={handleDrag}
                            onDragLeave={handleDrag}
                            onDragOver={handleDrag}
                            onDrop={handleDrop}
                        >
                            <input
                                type="file"
                                id="file-upload"
                                className="hidden"
                                accept="application/json"
                                onChange={handleChange}
                            />

                            <div className="flex flex-col items-center gap-4">
                                {isLoading ? (
                                    <Loader2 className="animate-spin text-primary" size={48} />
                                ) : (
                                    <Upload className="text-gray-400" size={48} />
                                )}

                                <div>
                                    <label
                                        htmlFor="file-upload"
                                        className="text-primary font-bold hover:underline cursor-pointer text-lg"
                                    >
                                        Click to upload
                                    </label>
                                    <span className="text-gray-500"> or drag and drop</span>
                                </div>
                                <p className="text-sm text-gray-400">Supported format: JSON (Commune List or Hierarchical)</p>
                            </div>
                        </div>

                        {/* Status Message */}
                        {status.message && (
                            <div className={`mt-6 p-4 rounded-lg flex items-center gap-3 ${status.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                                {status.type === 'success' ? <Check size={20} /> : <AlertTriangle size={20} />}
                                <p className="font-medium">{status.message}</p>
                            </div>
                        )}
                    </div>

                    <div className="bg-blue-50 border border-blue-100 rounded-xl p-6">
                        <h3 className="font-bold text-blue-800 mb-2">JSON Structure Guide (Flat Format)</h3>
                        <pre className="text-xs bg-white p-4 rounded border border-blue-100 overflow-x-auto text-gray-600">
                            {`[
  {
    "id": 10,
    "commune_name_ascii": "In Zghmir",
    "commune_name": "إن زغمير",
    "wilaya_code": "01",
    "wilaya_name_ascii": "Adrar",
    "wilaya_name": "أدرار"
  },
  ...
]`}
                        </pre>
                    </div>
                </div>

                {/* Data Viewer Section */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col h-[800px] overflow-hidden">
                    <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
                        <div>
                            <h2 className="font-bold text-lg text-gray-800 flex items-center gap-2">
                                <MapPin size={20} className="text-primary" />
                                Pricing Manager
                            </h2>
                            <p className="text-xs text-gray-500">
                                {locations.length} Wilayas
                            </p>
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={fetchLocations}
                                className="p-2 hover:bg-gray-200 rounded-lg text-gray-500 transition-colors"
                                title="Refresh"
                            >
                                <RefreshCw size={18} className={isLoadingData ? "animate-spin" : ""} />
                            </button>
                        </div>
                    </div>

                    {/* Bulk Actions Toolbar */}
                    <div className="px-4 py-3 border-b border-gray-100 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider min-w-[60px]">Home:</span>
                            <div className="flex bg-gray-100 p-1 rounded-lg">
                                <button onClick={() => toggleAllFree('home', true)} className="px-3 py-1 text-xs font-semibold rounded-md transition-all hover:bg-white hover:shadow-sm text-gray-600 hover:text-green-600 flex items-center gap-1">
                                    Set Free
                                </button>
                                <div className="w-px bg-gray-200 my-1 mx-1"></div>
                                <button onClick={() => toggleAllFree('home', false)} className="px-3 py-1 text-xs font-semibold rounded-md transition-all hover:bg-white hover:shadow-sm text-gray-600 hover:text-blue-600">
                                    Set Paid
                                </button>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider min-w-[60px]">Stop Desk:</span>
                            <div className="flex bg-gray-100 p-1 rounded-lg">
                                <button onClick={() => toggleAllFree('desk', true)} className="px-3 py-1 text-xs font-semibold rounded-md transition-all hover:bg-white hover:shadow-sm text-gray-600 hover:text-green-600 flex items-center gap-1">
                                    Set Free
                                </button>
                                <div className="w-px bg-gray-200 my-1 mx-1"></div>
                                <button onClick={() => toggleAllFree('desk', false)} className="px-3 py-1 text-xs font-semibold rounded-md transition-all hover:bg-white hover:shadow-sm text-gray-600 hover:text-blue-600">
                                    Set Paid
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="flex-1 overflow-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 text-gray-500 font-medium sticky top-0 z-10 shadow-sm">
                                <tr>
                                    <th className="p-2 w-12 text-center text-xs">ID</th>
                                    <th className="p-2 text-xs">Location</th>
                                    <th className="p-2 w-20 text-center text-xs">Zones</th>
                                    <th className="p-2 text-center text-xs">Home Delivery</th>
                                    <th className="p-2 text-center text-xs">Stop Desk</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {isLoadingData ? (
                                    <tr>
                                        <td colSpan={5} className="p-8 text-center text-gray-400">
                                            <Loader2 size={24} className="animate-spin inline-block mr-2" /> Loading...
                                        </td>
                                    </tr>
                                ) : locations.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="p-8 text-center text-gray-400">
                                            <div className="flex flex-col items-center justify-center h-full text-gray-400 text-center p-8">
                                                <div className="bg-gray-100 p-4 rounded-full mb-4">
                                                    <MapPin size={32} />
                                                </div>
                                                <p className="font-medium text-gray-600">No location data found</p>
                                                <p className="text-sm">Upload a JSON file to populate the database.</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    locations.map((wilaya) => (
                                        <tr key={wilaya.id} className="hover:bg-blue-50/50 transition-colors group text-sm">
                                            <td className="p-2 text-center font-mono text-gray-400 w-12">{wilaya.id}</td>
                                            <td className="p-2">
                                                <div className="font-bold text-gray-900 leading-tight">{wilaya.name}</div>
                                                <div className="text-[10px] text-gray-500 font-arabic">{wilaya.arName}</div>
                                            </td>
                                            <td className="p-2 text-center w-20">
                                                <span className="bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded text-[10px]">
                                                    {wilaya.communes.length}
                                                </span>
                                            </td>

                                            {/* Home Price Cell */}
                                            <td className="p-2">
                                                <div className="flex items-center justify-center gap-1">
                                                    <div className={`relative flex items-center border rounded-lg overflow-hidden w-24 transition-colors ${wilaya.isFreeShipping ? 'border-green-300 bg-green-50' : 'border-gray-200 bg-white'}`}>
                                                        <input
                                                            type="number"
                                                            defaultValue={wilaya.shippingPrice || 0}
                                                            onBlur={(e) => updatePrice(wilaya.id, e.target.value, 'home')}
                                                            disabled={!!wilaya.isFreeShipping}
                                                            className={`w-full py-1 pl-2 pr-6 text-xs font-bold bg-transparent outline-none text-right ${wilaya.isFreeShipping ? 'text-green-700 opacity-50' : 'text-gray-900'}`}
                                                        />
                                                        <span className="absolute right-2 text-[10px] text-gray-400">DA</span>
                                                    </div>
                                                    <button
                                                        onClick={() => toggleFree(wilaya.id, !wilaya.isFreeShipping, 'home')}
                                                        className={`p-1 rounded-md border transition-all flex-shrink-0 ${wilaya.isFreeShipping ? 'bg-green-500 border-green-600 text-white shadow-sm' : 'border-gray-200 text-gray-400 hover:border-green-500 hover:text-green-500'}`}
                                                        title={wilaya.isFreeShipping ? "Disable Free Shipping" : "Enable Free Shipping"}
                                                    >
                                                        <Check size={12} strokeWidth={3} className={wilaya.isFreeShipping ? "opacity-100" : "opacity-0 group-hover:opacity-50"} />
                                                    </button>
                                                </div>
                                            </td>

                                            {/* Desk Price Cell */}
                                            <td className="p-2">
                                                <div className="flex items-center justify-center gap-1">
                                                    <div className={`relative flex items-center border rounded-lg overflow-hidden w-24 transition-colors ${wilaya.isDeskFreeShipping ? 'border-green-300 bg-green-50' : 'border-gray-200 bg-white'}`}>
                                                        <input
                                                            type="number"
                                                            defaultValue={wilaya.deskPrice || 0}
                                                            onBlur={(e) => updatePrice(wilaya.id, e.target.value, 'desk')}
                                                            disabled={!!wilaya.isDeskFreeShipping}
                                                            className={`w-full py-1 pl-2 pr-6 text-xs font-bold bg-transparent outline-none text-right ${wilaya.isDeskFreeShipping ? 'text-green-700 opacity-50' : 'text-gray-900'}`}
                                                        />
                                                        <span className="absolute right-2 text-[10px] text-gray-400">DA</span>
                                                    </div>
                                                    <button
                                                        onClick={() => toggleFree(wilaya.id, !wilaya.isDeskFreeShipping, 'desk')}
                                                        className={`p-1 rounded-md border transition-all flex-shrink-0 ${wilaya.isDeskFreeShipping ? 'bg-green-500 border-green-600 text-white shadow-sm' : 'border-gray-200 text-gray-400 hover:border-green-500 hover:text-green-500'}`}
                                                        title={wilaya.isDeskFreeShipping ? "Disable Free Shipping" : "Enable Free Shipping"}
                                                    >
                                                        <Check size={12} strokeWidth={3} className={wilaya.isDeskFreeShipping ? "opacity-100" : "opacity-0 group-hover:opacity-50"} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    )))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
