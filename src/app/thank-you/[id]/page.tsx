import Link from 'next/link';
import { prisma } from '@/lib/db';
import { CheckCircle, Package, ArrowRight, MapPin, Calendar, ShoppingBag, Truck } from 'lucide-react';
import { notFound } from 'next/navigation';

interface PageProps {
    params: Promise<{ id: string }>;
}

export default async function ThankYouPage(props: PageProps) {
    const params = await props.params;
    const { id } = params;

    const order = await prisma.order.findUnique({
        where: { id },
        include: { items: true }
    });

    if (!order) {
        return notFound();
    }

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center p-4">
            <div className="max-w-3xl w-full space-y-8" dir="rtl">
                {/* Success Card */}
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
                    {/* Header with Pattern */}
                    <div className="bg-primary/5 p-10 text-center relative overflow-hidden">
                        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ef4444_1px,transparent_1px)] [background-size:16px_16px]"></div>

                        <div className="relative z-10 flex flex-col items-center">
                            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6 ring-8 ring-green-50 animate-bounce-slow">
                                <CheckCircle className="w-10 h-10 text-green-600" />
                            </div>
                            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight sm:text-4xl text-center">
                                شكراً لطلبك!
                            </h1>
                            <p className="mt-2 text-lg text-gray-600 max-w-lg mx-auto text-center">
                                لقد استلمنا طلبك وسنبدأ في تجهيزه قريباً.
                            </p>
                            <div className="mt-6 inline-flex items-center px-4 py-2 rounded-full bg-white border border-gray-200 text-sm font-medium text-gray-600 shadow-sm gap-2">
                                <span className="opacity-50">رقم الطلب:</span>
                                <span className="font-mono text-gray-900" dir="ltr">{order.id.split('-')[0].toUpperCase()}</span>
                            </div>
                        </div>
                    </div>

                    {/* Order Details Body */}
                    <div className="p-8 sm:p-10">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">

                            {/* Right Col (visually left in RTL): Order Info */}
                            <div className="space-y-6">
                                <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                    <ShoppingBag size={20} className="text-primary" />
                                    ملخص الطلب
                                </h3>
                                <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                                    {order.items.map((item) => (
                                        <div key={item.id} className="flex justify-between items-start text-sm">
                                            <div className="flex gap-3">
                                                <div className="w-10 h-10 bg-white rounded border border-gray-200 flex items-center justify-center shrink-0 overflow-hidden">
                                                    {item.image ? (
                                                        <img src={item.image} alt="" className="w-full h-full object-contain" />
                                                    ) : (
                                                        <Package size={16} className="text-gray-400" />
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="font-medium text-gray-900 line-clamp-1">{item.title}</p>
                                                    <p className="text-gray-500 text-right">الكمية: {item.quantity}</p>
                                                </div>
                                            </div>
                                            <span className="font-medium text-gray-900">{(item.price * item.quantity).toLocaleString()} د.ج</span>
                                        </div>
                                    ))}

                                    <div className="border-t border-gray-200 pt-3 flex justify-between items-center font-bold text-lg text-gray-900 mt-4">
                                        <span>المجموع</span>
                                        <span>{order.total.toLocaleString()} د.ج</span>
                                    </div>
                                </div>
                            </div>

                            {/* Left Col (visually right in RTL): Customer Info */}
                            <div className="space-y-6">
                                <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                    <Truck size={20} className="text-primary" />
                                    تفاصيل التوصيل
                                </h3>
                                <div className="space-y-4">
                                    <div className="flex items-start gap-4">
                                        <div className="mt-1 bg-blue-50 p-2 rounded-lg text-blue-600">
                                            <MapPin size={20} />
                                        </div>
                                        <div>
                                            <p className="font-medium text-gray-900">عنوان التوصيل</p>
                                            <p className="text-gray-600 text-sm mt-1">{order.customerName}</p>
                                            <p className="text-gray-600 text-sm">{order.customerAddress}</p>
                                            <p className="text-gray-600 text-sm">{order.customerCity}</p>
                                            <p className="text-gray-600 text-sm mt-1" dir="ltr">{order.customerPhone}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-4">
                                        <div className="mt-1 bg-purple-50 p-2 rounded-lg text-purple-600">
                                            <Calendar size={20} />
                                        </div>
                                        <div>
                                            <p className="font-medium text-gray-900">وقت التوصيل المتوقع</p>
                                            <p className="text-gray-600 text-sm mt-1">
                                                من يومين إلى 4 أيام
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="mt-10 pt-8 border-t border-gray-100 flex flex-col sm:flex-row gap-4 justify-center">
                            <Link
                                href="/"
                                className="inline-flex justify-center items-center px-6 py-3 border border-transparent text-base font-medium rounded-lg text-white bg-primary hover:bg-red-700 transition-colors shadow-lg shadow-primary/25"
                            >
                                <ArrowRight className="ml-2 -mr-1 h-5 w-5 rotate-180 order-first" />
                                متابعة التسوق
                            </Link>
                            {/* Hidden Track Order for now or link to generic help */}
                        </div>
                    </div>
                </div>

                {/* Footer Help */}
                <p className="text-center text-sm text-gray-500">
                    تحتاج مساعدة؟ <a href="#" className="font-medium text-primary hover:underline">تواصل مع الدعم</a>
                </p>
            </div>
        </div>
    );
}
