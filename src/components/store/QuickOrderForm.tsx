'use client';

import { useState, useEffect } from 'react';
import { User, Phone, MapPin, CheckCircle, Truck, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface QuickOrderFormProps {
    productId: number | string;
    productTitle: string;
    price: number;
    productImage: string;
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

export default function QuickOrderForm({ productId, productTitle, price, productImage }: QuickOrderFormProps) {
    const router = useRouter();
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        wilayaId: '',
        commune: '',
        deliveryType: 'home'
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);
    const [phoneError, setPhoneError] = useState('');

    // Location Data
    const [wilayas, setWilayas] = useState<Wilaya[]>([]);
    const [isLoadingLocations, setIsLoadingLocations] = useState(true);
    const [selectedWilaya, setSelectedWilaya] = useState<Wilaya | null>(null);
    const [communes, setCommunes] = useState<Commune[]>([]);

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

    const handleWilayaChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const id = parseInt(e.target.value);
        const wilaya = wilayas.find(w => w.id === id);

        setSelectedWilaya(wilaya || null);
        setCommunes(wilaya ? wilaya.communes : []);
        setFormData(prev => ({ ...prev, wilayaId: e.target.value, commune: '' }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Phone Validation
        const phoneRegex = /^(05|06|07)[0-9]{8}$/;
        if (!phoneRegex.test(formData.phone)) {
            setPhoneError('رقم الهاتف غير صحيح (يجب أن يبدأ بـ 05, 06, 07 ويتكون من 10 أرقام)');
            return;
        }

        setIsSubmitting(true);

        try {
            // Mock API call
            await new Promise(resolve => setTimeout(resolve, 1000));

            const shippingCost = selectedWilaya
                ? (formData.deliveryType === 'home' ? (selectedWilaya.shippingPrice || 0) : (selectedWilaya.deskPrice || 0))
                : 0;
            const total = price + shippingCost;

            const deliveryLabel = formData.deliveryType === 'home' ? 'Home Delivery' : 'Stop Desk';

            // In a real app, you would send this to your API
            const res = await fetch('/api/orders/quick-order', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...formData,
                    items: [{
                        productId,
                        title: productTitle,
                        price,
                        quantity: 1,
                        image: '' // Ideally pass image too
                    }],
                    total: total,
                    paymentMethod: 'cod',
                    shippingCost: shippingCost,
                    deliveryType: formData.deliveryType,
                    wilaya: selectedWilaya?.name, // Fixed: Send 'wilaya' as expected by API
                    communeName: formData.commune
                })
            });

            if (res.ok) {
                setSuccess(true);
                // Redirect or show thank you
                // setTimeout(() => router.push('/thank-you'), 2000);
            } else {
                const data = await res.json();
                setPhoneError(data.error || 'حدث خطأ ما، يرجى المحاولة لاحقاً');
                setIsSubmitting(false); // Ensure spinner stops on error
            }
        } catch (e) {
            console.error('Order failed', e);
            setPhoneError('حدث خطأ في الاتصال');
        } finally {
            if (!success) setIsSubmitting(false); // Make sure to stop loading if not success (though handled above, this is safety)
        }
    };

    if (success) {
        return (
            <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 text-center py-12">
                <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-900 mb-2">طلبك تم بنجاح!</h3>
                <p className="text-gray-500">سنتصل بك قريبا لتأكيد الطلب</p>
                <button
                    onClick={() => router.push('/shop')}
                    className="mt-6 text-primary font-bold hover:underline"
                >
                    متابعة التسوق
                </button>
            </div>
        );
    }

    return (
        <div className="bg-white p-6 rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-gray-100" dir="rtl">
            <h3 className="text-xl font-bold text-center text-gray-900 mb-6">ادخل معلوماتك الشخصية</h3>

            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Name */}
                <div className="relative">
                    <input
                        type="text"
                        required
                        placeholder="الاسم الكامل"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full pl-4 pr-12 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-right"
                    />
                    <div className="absolute right-0 top-0 h-full w-10 flex items-center justify-center bg-gray-200 rounded-r-lg border-l border-gray-200 text-gray-500">
                        <User size={18} />
                    </div>
                </div>

                {/* Phone */}
                <div className="relative">
                    <input
                        type="tel"
                        required
                        dir="ltr"
                        placeholder="رقم الهاتف"
                        value={formData.phone}
                        onChange={(e) => {
                            const val = e.target.value.replace(/\D/g, '').slice(0, 10);
                            setFormData({ ...formData, phone: val });
                            setPhoneError('');
                        }}
                        maxLength={10}
                        className={`w-full pl-4 pr-12 py-3 bg-gray-50 border rounded-lg focus:outline-none focus:ring-1 transition-all text-right placeholder:text-right ${phoneError ? 'border-red-500 ring-red-500' : 'border-gray-200 focus:border-primary focus:ring-primary'}`}
                        style={{ textAlign: 'right' }}
                    />
                    <div className={`absolute right-0 top-0 h-full w-10 flex items-center justify-center rounded-r-lg border transition-colors ${phoneError ? 'bg-red-50 border-red-500 text-red-500' : 'bg-gray-200 border-gray-200 text-gray-500'}`}>
                        <Phone size={18} className="transform scale-x-[-1]" />
                    </div>
                    {phoneError && <p className="text-red-500 text-xs mt-1 text-center font-bold">{phoneError}</p>}
                </div>

                <div className="relative">
                    {isLoadingLocations ? (
                        <div className="w-full pl-4 pr-12 py-3 bg-gray-50 border border-gray-200 rounded-lg text-right text-gray-500 flex items-center justify-end gap-2">
                            <span>جاري تحميل الولايات...</span>
                            <Loader2 size={16} className="animate-spin" />
                        </div>
                    ) : (
                        <select
                            required
                            value={formData.wilayaId}
                            onChange={handleWilayaChange}
                            className="w-full pl-4 pr-12 py-3 bg-white border border-gray-200 rounded-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary appearance-none cursor-pointer text-right"
                            dir="rtl"
                        >
                            <option value="">الولاية</option>
                            {wilayas.map((w) => (
                                <option key={w.id} value={w.id}>
                                    {w.id} - {w.arName || w.name} {/* Prefer Arabic name if available since this is RTL form */}
                                </option>
                            ))}
                        </select>
                    )}
                    <div className="absolute right-0 top-0 h-full w-10 flex items-center justify-center bg-gray-200 rounded-r-lg border-l border-gray-200 text-gray-500 pointer-events-none">
                        <MapPin size={18} />
                    </div>
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                    </div>
                </div>

                {/* Commune */}
                <div className="relative">
                    <select
                        required
                        value={formData.commune}
                        onChange={(e) => setFormData({ ...formData, commune: e.target.value })}
                        disabled={!formData.wilayaId || communes.length === 0}
                        className="w-full pl-4 pr-12 py-3 bg-white border border-gray-200 rounded-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary appearance-none cursor-pointer disabled:bg-gray-50 disabled:text-gray-400 text-right"
                        dir="rtl"
                    >
                        <option value="">البلدية</option>
                        {communes.map((c) => (
                            <option key={c.id} value={c.name}>
                                {c.arName || c.name}
                            </option>
                        ))}
                    </select>
                    <div className="absolute right-0 top-0 h-full w-10 flex items-center justify-center bg-gray-200 rounded-r-lg border-l border-gray-200 text-gray-500 pointer-events-none">
                        <MapPin size={18} />
                    </div>
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                    </div>
                </div>

                {/* Delivery Method Toggle */}
                <div className="mb-4">
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-2">طريقة التوصيل</label>
                    <div className="grid grid-cols-2 gap-3">
                        <button
                            type="button"
                            onClick={() => setFormData(prev => ({ ...prev, deliveryType: 'home' }))}
                            className={`p-3 rounded-lg border text-sm font-bold flex flex-col items-center gap-1 transition-all ${formData.deliveryType === 'home' ? 'border-primary bg-primary/5 text-primary' : 'border-gray-200 text-gray-500 hover:border-gray-300'}`}
                        >
                            <div className="flex items-center gap-1"><Truck size={14} /> توصيل للمنزل</div>
                            {selectedWilaya && <span className="text-xs">
                                {(selectedWilaya.isFreeShipping) ? 'مجاني' : `${selectedWilaya.shippingPrice?.toLocaleString() || 0} DA`}
                            </span>}
                        </button>
                        <button
                            type="button"
                            onClick={() => setFormData(prev => ({ ...prev, deliveryType: 'desk' }))}
                            className={`p-3 rounded-lg border text-sm font-bold flex flex-col items-center gap-1 transition-all ${formData.deliveryType === 'desk' ? 'border-primary bg-primary/5 text-primary' : 'border-gray-200 text-gray-500 hover:border-gray-300'}`}
                        >
                            <div className="flex items-center gap-1"><MapPin size={14} /> استلام من المكتب</div>
                            {selectedWilaya && <span className="text-xs">
                                {(selectedWilaya.isDeskFreeShipping) ? 'مجاني' : `${selectedWilaya.deskPrice?.toLocaleString() || 0} DA`}
                            </span>}
                        </button>
                    </div>
                </div>

                {/* Submit Button */}
                {/* Submit Button */}
                {/* Order Summary */}
                <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 mt-6">
                    <div className="flex justify-between items-center mb-2 text-sm text-gray-500">
                        <span>سعر المنتج:</span>
                        <span dir="ltr">{price.toLocaleString()} DA</span>
                    </div>
                    <div className="flex justify-between items-center mb-2 text-sm text-gray-500">
                        <span>سعر التوصيل:</span>
                        <span dir="ltr">
                            {selectedWilaya
                                ? (formData.deliveryType === 'home'
                                    ? (selectedWilaya.isFreeShipping ? 'مجاني' : `${selectedWilaya.shippingPrice?.toLocaleString() || 0} DA`)
                                    : (selectedWilaya.isDeskFreeShipping ? 'مجاني' : `${selectedWilaya.deskPrice?.toLocaleString() || 0} DA`)
                                )
                                : '0 DA' // Or '-'
                            }
                        </span>
                    </div>
                    <div className="border-t border-gray-200 my-2"></div>
                    <div className="flex justify-between items-center text-lg font-bold text-gray-900">
                        <span>الإجمالي:</span>
                        <span dir="ltr" className="text-primary text-xl">
                            {(price + (selectedWilaya ?
                                (formData.deliveryType === 'home'
                                    ? (selectedWilaya.isFreeShipping ? 0 : (selectedWilaya.shippingPrice || 0))
                                    : (selectedWilaya.isDeskFreeShipping ? 0 : (selectedWilaya.deskPrice || 0))
                                ) : 0)).toLocaleString()} DA
                        </span>
                    </div>
                </div>

                {/* Submit Button */}
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="group relative w-full bg-gradient-to-r from-[var(--primary)] to-red-600 hover:to-[var(--primary)] text-white font-bold py-4 rounded-xl shadow-lg shadow-red-500/30 flex items-center justify-center gap-3 transition-all active:scale-[0.98] disabled:opacity-75 disabled:cursor-not-allowed overflow-hidden"
                >
                    {/* Shine Effect */}
                    <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 pointer-events-none skew-y-12"></div>

                    {isSubmitting ? <Loader2 className="animate-spin relative z-10" /> : (
                        <div className="flex items-center gap-2 relative z-10 whitespace-nowrap">
                            <span className="text-xl">تأكيد الطلب</span>
                            <CheckCircle className="w-6 h-6 opacity-80" />
                        </div>
                    )}
                </button>
            </form>
        </div>
    );
}
