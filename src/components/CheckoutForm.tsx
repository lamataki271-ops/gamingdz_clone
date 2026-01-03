'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ShoppingCart, CheckCircle, Truck, MapPin, User, Phone, Loader2, ChevronDown, Building2 } from 'lucide-react';

interface CheckoutFormProps {
    productIds: number[];
    totalAmount: number;
}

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

export default function CheckoutForm({ productIds, totalAmount }: CheckoutFormProps) {
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Location Data
    const [wilayas, setWilayas] = useState<Wilaya[]>([]);
    const [isLoadingLocations, setIsLoadingLocations] = useState(true);
    const [selectedWilaya, setSelectedWilaya] = useState<Wilaya | null>(null);
    const [communes, setCommunes] = useState<Commune[]>([]);

    const [formData, setFormData] = useState({
        fullName: '',
        phone: '',
        address: '',
        wilayaId: '',
        commune: '',
        zipCode: '', // Optional now
        deliveryType: 'home', // 'home' | 'desk'
    });

    // Fetch Locations on Mount
    useEffect(() => {
        async function fetchLocations() {
            try {
                const res = await fetch('/api/locations');
                if (res.ok) {
                    const data = await res.json();
                    setWilayas(data);
                }
            } catch (e) {
                console.error("Failed to load locations", e);
            } finally {
                setIsLoadingLocations(false);
            }
        }
        fetchLocations();
    }, []);

    // Handle Wilaya Change
    const handleWilayaChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const id = parseInt(e.target.value);
        const wilaya = wilayas.find(w => w.id === id);

        setSelectedWilaya(wilaya || null);
        setCommunes(wilaya ? wilaya.communes : []);
        setFormData(prev => ({ ...prev, wilayaId: e.target.value, commune: '' }));
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            const res = await fetch('/api/orders/checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...formData,
                    productIds
                })
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Something went wrong');
            }

            const wilayaName = selectedWilaya?.name || formData.wilayaId;

            // Redirect to thank you page
            router.push(`/thank-you/${data.orderId}`);

        } catch (error) {
            console.error('Order failed:', error);
            alert('Failed to place order. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    // Helper to calculate shipping cost
    const getShippingCost = () => {
        if (!selectedWilaya) return 0;

        if (formData.deliveryType === 'home') {
            return selectedWilaya.isFreeShipping ? 0 : (selectedWilaya.shippingPrice || 0);
        } else {
            return selectedWilaya.isDeskFreeShipping ? 0 : (selectedWilaya.deskPrice || 0);
        }
    };

    const shippingCost = getShippingCost();
    const finalTotal = totalAmount + shippingCost;

    return (
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-200 p-8" dir="rtl">
            <h2 className="text-2xl font-bold mb-6 flex items-center justify-center gap-2 text-center text-primary">
                ادخل معلوماتك الشخصية
            </h2>

            <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-1">الإسم الكامل</label>
                <div className="relative">
                    <User className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        required
                        type="text"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleChange}
                        className="w-full pr-10 pl-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-right"
                        placeholder="أدخل اسمك الكامل"
                        dir="auto"
                    />
                </div>
            </div>

            <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-1">رقم الهاتف</label>
                <div className="relative">
                    <Phone className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        required
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        className="w-full pr-10 pl-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-right"
                        placeholder="05 XX XX XX XX"
                        dir="ltr"
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                {/* Wilaya Selector */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">الولاية</label>
                    <div className="relative">
                        <MapPin className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
                        <ChevronDown className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
                        {isLoadingLocations ? (
                            <div className="w-full pr-10 py-3 border border-gray-200 rounded-lg bg-gray-50 flex items-center gap-2 text-gray-500">
                                <Loader2 size={16} className="animate-spin" /> جاري التحميل...
                            </div>
                        ) : (
                            <select
                                required
                                name="wilayaId"
                                value={formData.wilayaId}
                                onChange={handleWilayaChange}
                                className="w-full pr-10 pl-10 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all bg-white appearance-none cursor-pointer"
                            >
                                <option value="">اختر الولاية</option>
                                {wilayas.map((w) => (
                                    <option key={w.id} value={w.id}>
                                        {w.id} - {w.arName || w.name}
                                    </option>
                                ))}
                            </select>
                        )}
                    </div>
                </div>

                {/* Commune Selector */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">البلدية</label>
                    <div className="relative">
                        <Building2 className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
                        <ChevronDown className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
                        <select
                            required
                            name="commune"
                            value={formData.commune}
                            onChange={handleChange}
                            disabled={!selectedWilaya || communes.length === 0}
                            className="w-full pr-10 pl-10 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all bg-white appearance-none disabled:bg-gray-100 disabled:text-gray-400 cursor-pointer disabled:cursor-not-allowed"
                        >
                            <option value="">اختر البلدية</option>
                            {communes.map((c) => (
                                <option key={c.id} value={c.name}>
                                    {c.arName || c.name}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-1">العنوان</label>
                <div className="relative">
                    <MapPin className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        required
                        type="text"
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        className="w-full pr-10 pl-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-right"
                        placeholder="الحي، رقم المنزل..."
                        dir="auto"
                    />
                </div>
            </div>

            <div className="mb-6 lg:mb-8">
                <label className="block text-sm font-bold text-gray-700 mb-2">طريقة التوصيل</label>
                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                    <label className={`
                        relative flex flex-col p-3 sm:p-4 border rounded-xl cursor-pointer transition-all h-full
                        ${formData.deliveryType === 'home' ? 'border-primary bg-primary/5 ring-1 ring-primary shadow-sm' : 'border-gray-200 hover:border-gray-300'}
                    `}>
                        <input
                            type="radio"
                            name="deliveryType"
                            value="home"
                            checked={formData.deliveryType === 'home'}
                            onChange={() => setFormData(prev => ({ ...prev, deliveryType: 'home' }))}
                            className="sr-only"
                        />
                        <div className="font-bold text-gray-900 flex items-center gap-2 mb-1">
                            <Truck size={18} className={formData.deliveryType === 'home' ? 'text-primary' : 'text-gray-400'} />
                            <span className="text-sm sm:text-base">توصيل للمنزل</span>
                        </div>
                        <div className="text-xs text-gray-500 mb-2 leading-tight">يصلك الطلب الى باب منزلك</div>
                        {selectedWilaya && (
                            <div className="mt-auto font-bold text-sm text-primary">
                                {(selectedWilaya.isFreeShipping)
                                    ? <span className="text-green-600">مجاني</span>
                                    : `${selectedWilaya.shippingPrice?.toLocaleString() || 0} د.ج`
                                }
                            </div>
                        )}
                    </label>

                    <label className={`
                        relative flex flex-col p-3 sm:p-4 border rounded-xl cursor-pointer transition-all h-full
                        ${formData.deliveryType === 'desk' ? 'border-primary bg-primary/5 ring-1 ring-primary shadow-sm' : 'border-gray-200 hover:border-gray-300'}
                    `}>
                        <input
                            type="radio"
                            name="deliveryType"
                            value="desk"
                            checked={formData.deliveryType === 'desk'}
                            onChange={() => setFormData(prev => ({ ...prev, deliveryType: 'desk' }))}
                            className="sr-only"
                        />
                        <div className="font-bold text-gray-900 flex items-center gap-2 mb-1">
                            <MapPin size={18} className={formData.deliveryType === 'desk' ? 'text-primary' : 'text-gray-400'} />
                            <span className="text-sm sm:text-base">استلام من المكتب</span>
                        </div>
                        <div className="text-xs text-gray-500 mb-2 leading-tight">استلم طلبك من مكتب شركة التوصيل</div>
                        {selectedWilaya && (
                            <div className="mt-auto font-bold text-sm text-primary">
                                {(selectedWilaya.isDeskFreeShipping)
                                    ? <span className="text-green-600">مجاني</span>
                                    : `${selectedWilaya.deskPrice?.toLocaleString() || 0} د.ج`
                                }
                            </div>
                        )}
                    </label>
                </div>
            </div>

            <div className="mb-8">
                <label className="block text-sm font-bold text-gray-700 mb-2">طريقة الدفع</label>
                <div className="border border-primary bg-primary/5 rounded-xl p-4 flex items-start gap-4 ring-1 ring-primary shadow-sm">
                    <div className="mt-0.5 w-5 h-5 rounded-full border-[6px] border-primary bg-white shrink-0"></div>
                    <div>
                        <span className="font-bold text-gray-900 block text-sm sm:text-base">الدفع عند الإستلام</span>
                        <p className="text-xs sm:text-sm text-gray-500 mt-0.5 leading-snug">ادفع بأمان نقداً عند استلام حاسوبك.</p>
                    </div>
                </div>
            </div>

            {/* Total Summary */}
            <div className="mt-8 border-t border-gray-100 pt-6 space-y-3">
                <div className="flex justify-between items-center text-gray-600 text-sm">
                    <span>المجموع الفرعي</span>
                    <span>{totalAmount.toLocaleString()} د.ج</span>
                </div>
                <div className="flex justify-between items-center text-gray-600 text-sm mb-2">
                    <span>مصاريف الشحن</span>
                    <span>
                        {selectedWilaya
                            ? (shippingCost === 0
                                ? <span className="text-green-600 font-bold">مجاني</span>
                                : `${shippingCost.toLocaleString()} د.ج`)
                            : <span className="text-gray-400 italic">اختر الولاية</span>
                        }
                    </span>
                </div>
                <div className="flex justify-between items-center bg-gray-50 p-4 rounded-lg border border-gray-100">
                    <span className="text-lg font-bold text-gray-800">المجموع الكلي</span>
                    <span className="text-2xl font-black text-primary">
                        {finalTotal.toLocaleString()} د.ج
                    </span>
                </div>
            </div>

            <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-primary text-white font-bold py-4 rounded-lg hover:bg-red-700 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed shadow-lg shadow-primary/30 text-lg mt-6"
            >
                {isSubmitting ? (
                    'جاري المعالجة...'
                ) : (
                    <>
                        <CheckCircle size={24} />
                        تأكيد الطلب
                    </>
                )}
            </button>
        </form>
    );
}
