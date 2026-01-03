'use client';

import React, { useCallback, useEffect, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';

interface BannerSlide {
    id: string;
    title: string;
    subtitle: string;
    imageDesktop: string;
    imageMobile: string;
    link: string;
    buttonText: string;
    textAlign: 'left' | 'center' | 'right';
    textColor: string;
    buttonColor: string;
    overlayOpacity: number;
}

export default function HeroSlider() {
    const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true }, [Autoplay({ delay: 5000 })]);
    const [slides, setSlides] = useState<BannerSlide[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('/api/settings')
            .then(res => res.json())
            .then(data => {
                try {
                    const parsedBanners = JSON.parse(data.banners || '[]');
                    if (parsedBanners.length > 0) {
                        setSlides(parsedBanners);
                    } else {
                        // Fallback logic if banners empty? Maybe show default or legacy
                        // For now let's show default if empty
                        setSlides(defaultSlides);
                    }
                } catch (e) {
                    setSlides(defaultSlides);
                }
            })
            .catch(err => {
                console.error(err);
                setSlides(defaultSlides);
            })
            .finally(() => setLoading(false));
    }, []);

    const scrollPrev = useCallback(() => {
        if (emblaApi) emblaApi.scrollPrev();
    }, [emblaApi]);

    const scrollNext = useCallback(() => {
        if (emblaApi) emblaApi.scrollNext();
    }, [emblaApi]);

    const defaultSlides: BannerSlide[] = [
        {
            id: 'default-1',
            title: 'RTX 40 SERIES',
            subtitle: 'Ultimate Performance for Gamers and Creators',
            imageDesktop: 'https://placehold.co/1920x600/111/FFF?text=RTX+4090+Available+Now',
            imageMobile: 'https://placehold.co/1080x1350/111/FFF?text=RTX+4090',
            link: '/shop',
            buttonText: 'Shop Now',
            textAlign: 'left',
            textColor: '#FFFFFF',
            buttonColor: '#D32F2F',
            overlayOpacity: 40
        }
    ];

    if (loading) return <div className="h-[400px] md:h-[500px] bg-gray-100 animate-pulse" />;

    return (
        <div className="relative group">
            <div className="overflow-hidden" ref={emblaRef}>
                <div className="flex">
                    {slides.map((slide) => (
                        <div key={slide.id} className="flex-[0_0_100%] min-w-0 relative h-[500px] md:h-[600px] bg-gray-200 flex items-center justify-center">
                            {/* Overlay */}
                            <div
                                className="absolute inset-0 z-10 transition-opacity duration-300"
                                style={{ backgroundColor: `rgba(0,0,0,${(slide.overlayOpacity || 40) / 100})` }}
                            ></div>

                            {/* Responsive Image */}
                            <picture className="absolute inset-0 w-full h-full">
                                <source media="(max-width: 768px)" srcSet={slide.imageMobile || slide.imageDesktop} />
                                <img
                                    src={slide.imageDesktop || slide.imageMobile}
                                    alt={slide.title}
                                    className="w-full h-full object-cover"
                                />
                            </picture>

                            {/* Content */}
                            <div className={`relative z-20 container mx-auto px-4 md:px-12 w-full flex flex-col ${slide.textAlign === 'center' ? 'items-center text-center' :
                                    slide.textAlign === 'right' ? 'items-end text-right' : 'items-start text-left'
                                }`}>
                                <h2
                                    className="text-4xl md:text-6xl font-black mb-4 uppercase leading-none tracking-tight animate-in slide-in-from-bottom-5 duration-700 fade-in"
                                    style={{ color: slide.textColor || '#fff' }}
                                >
                                    {slide.title}
                                </h2>
                                <p
                                    className="text-lg md:text-2xl mb-8 font-medium max-w-2xl animate-in slide-in-from-bottom-5 duration-700 delay-150 fade-in"
                                    style={{ color: slide.textColor || '#fff' }}
                                >
                                    {slide.subtitle}
                                </p>
                                <Link
                                    href={slide.link || '/shop'}
                                    className="px-8 py-3.5 font-bold uppercase transition-transform hover:scale-105 active:scale-95 shadow-lg animate-in slide-in-from-bottom-5 duration-700 delay-300 fade-in"
                                    style={{
                                        backgroundColor: slide.buttonColor || '#D32F2F',
                                        color: '#fff'
                                    }}
                                >
                                    {slide.buttonText || 'Shop Now'}
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Navigation Buttons */}
            {slides.length > 1 && (
                <>
                    <button
                        onClick={scrollPrev}
                        className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/90 hover:text-black text-white backdrop-blur-sm p-3 rounded-full opacity-0 group-hover:opacity-100 transition-all z-20"
                    >
                        <ChevronLeft size={24} />
                    </button>
                    <button
                        onClick={scrollNext}
                        className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/90 hover:text-black text-white backdrop-blur-sm p-3 rounded-full opacity-0 group-hover:opacity-100 transition-all z-20"
                    >
                        <ChevronRight size={24} />
                    </button>
                </>
            )}
        </div>
    );
}
