import React, { useState } from 'react';
import { Plus, Trash2, MoveUp, MoveDown, Monitor, Smartphone, Layout, Type, Palette, Eye } from 'lucide-react';
import ImagePicker from './ImagePicker';

export interface BannerSlide {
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

interface BannerEditorProps {
    banners: BannerSlide[];
    onChange: (banners: BannerSlide[]) => void;
}

export default function BannerEditor({ banners, onChange }: BannerEditorProps) {
    const [activeSlideIndex, setActiveSlideIndex] = useState<number | null>(null);

    const addSlide = (e?: React.MouseEvent) => {
        e?.preventDefault(); // Prevent form submission
        const newSlide: BannerSlide = {
            id: crypto.randomUUID(),
            title: 'New Hero Slide',
            subtitle: 'Enter your subtitle here',
            imageDesktop: '',
            imageMobile: '',
            link: '/shop',
            buttonText: 'Shop Now',
            textAlign: 'left',
            textColor: '#FFFFFF',
            buttonColor: '#D32F2F', // Default Primary Red
            overlayOpacity: 40
        };
        onChange([...banners, newSlide]);
        setActiveSlideIndex(banners.length); // Open the new slide
    };

    const updateSlide = (index: number, updates: Partial<BannerSlide>) => {
        const newBanners = [...banners];
        newBanners[index] = { ...newBanners[index], ...updates };
        onChange(newBanners);
    };

    const removeSlide = (index: number, e?: React.MouseEvent) => {
        e?.preventDefault();
        e?.stopPropagation();
        if (confirm('Are you sure you want to delete this slide?')) {
            const newBanners = banners.filter((_, i) => i !== index);
            onChange(newBanners);
            setActiveSlideIndex(null);
        }
    };

    const moveSlide = (index: number, direction: 'up' | 'down', e?: React.MouseEvent) => {
        e?.preventDefault();
        e?.stopPropagation();
        const newBanners = [...banners];
        if (direction === 'up' && index > 0) {
            [newBanners[index], newBanners[index - 1]] = [newBanners[index - 1], newBanners[index]];
        } else if (direction === 'down' && index < newBanners.length - 1) {
            [newBanners[index], newBanners[index + 1]] = [newBanners[index + 1], newBanners[index]];
        }
        onChange(newBanners);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold text-gray-800">Hero Slides ({banners.length})</h3>
                <button
                    type="button"
                    onClick={addSlide}
                    className="flex items-center gap-2 px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors text-sm font-medium"
                >
                    <Plus size={16} />
                    Add Slide
                </button>
            </div>

            <div className="grid gap-4">
                {banners.map((slide, index) => (
                    <div key={slide.id || index} className="border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm hover:shadow-md transition-shadow">
                        {/* Slide Header / Summary */}
                        <div
                            className={`flex items-center justify-between p-4 cursor-pointer bg-gray-50 border-b border-gray-100 ${activeSlideIndex === index ? 'bg-blue-50/50' : ''}`}
                            onClick={() => setActiveSlideIndex(activeSlideIndex === index ? null : index)}
                        >
                            <div className="flex items-center gap-4">
                                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-gray-200 text-xs font-bold text-gray-600">
                                    {index + 1}
                                </span>
                                {slide.imageDesktop ? (
                                    <img src={slide.imageDesktop} alt="Preview" className="w-16 h-10 object-cover rounded border border-gray-200" />
                                ) : (
                                    <div className="w-16 h-10 bg-gray-200 rounded border border-gray-300 flex items-center justify-center text-gray-400">
                                        <Monitor size={16} />
                                    </div>
                                )}
                                <div>
                                    <p className="font-bold text-sm text-gray-800">{slide.title || 'Untitled Slide'}</p>
                                    <p className="text-xs text-gray-500 truncate max-w-[200px]">{slide.subtitle}</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={(e) => moveSlide(index, 'up', e)}
                                    disabled={index === 0}
                                    className="p-1.5 hover:bg-white rounded-md text-gray-500 disabled:opacity-30 transition-colors"
                                >
                                    <MoveUp size={16} />
                                </button>
                                <button
                                    type="button"
                                    onClick={(e) => moveSlide(index, 'down', e)}
                                    disabled={index === banners.length - 1}
                                    className="p-1.5 hover:bg-white rounded-md text-gray-500 disabled:opacity-30 transition-colors"
                                >
                                    <MoveDown size={16} />
                                </button>
                                <button
                                    type="button"
                                    onClick={(e) => removeSlide(index, e)}
                                    className="p-1.5 bg-white text-red-500 border border-gray-100 hover:bg-red-50 hover:border-red-200 rounded-md transition-all ml-2 shadow-sm"
                                    title="Delete Slide"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>

                        {/* Slide Editor Form */}
                        {activeSlideIndex === index && (
                            <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in slide-in-from-top-2 duration-200">
                                {/* Left Column: Content & Images */}
                                <div className="space-y-6">
                                    <h4 className="flex items-center gap-2 text-sm font-bold text-gray-900 uppercase tracking-wider border-b pb-2">
                                        <Layout size={16} className="text-primary" />
                                        Content & Images
                                    </h4>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <ImagePicker
                                                label="Desktop Image (Landscape)"
                                                value={slide.imageDesktop}
                                                onChange={(url) => updateSlide(index, { imageDesktop: Array.isArray(url) ? url[0] : url })}
                                                aspectRatio="video"
                                            />
                                            <p className="text-[10px] text-gray-500 mt-1 ml-1">Recommended: 1920x600px</p>
                                        </div>
                                        <div>
                                            <ImagePicker
                                                label="Mobile Image (Portrait)"
                                                value={slide.imageMobile}
                                                onChange={(url) => updateSlide(index, { imageMobile: Array.isArray(url) ? url[0] : url })}
                                                aspectRatio="portrait"
                                            />
                                            <p className="text-[10px] text-gray-500 mt-1 ml-1">Recommended: 1080x1350px</p>
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        <div>
                                            <label className="block text-xs font-bold text-gray-700 mb-1">Title</label>
                                            <input
                                                type="text"
                                                value={slide.title}
                                                onChange={(e) => updateSlide(index, { title: e.target.value })}
                                                className="w-full px-3 py-2 border rounded-md text-sm focus:border-primary focus:outline-none"
                                                placeholder="e.g. LEVEL UP YOUR GAMING"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-700 mb-1">Subtitle</label>
                                            <textarea
                                                value={slide.subtitle}
                                                onChange={(e) => updateSlide(index, { subtitle: e.target.value })}
                                                rows={2}
                                                className="w-full px-3 py-2 border rounded-md text-sm focus:border-primary focus:outline-none"
                                                placeholder="e.g. Discover the best gear..."
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-xs font-bold text-gray-700 mb-1">Button Text</label>
                                                <input
                                                    type="text"
                                                    value={slide.buttonText}
                                                    onChange={(e) => updateSlide(index, { buttonText: e.target.value })}
                                                    className="w-full px-3 py-2 border rounded-md text-sm"
                                                    placeholder="Shop Now"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-gray-700 mb-1">Link URL</label>
                                                <input
                                                    type="text"
                                                    value={slide.link}
                                                    onChange={(e) => updateSlide(index, { link: e.target.value })}
                                                    className="w-full px-3 py-2 border rounded-md text-sm"
                                                    placeholder="/shop"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Right Column: Appearance (Pro) */}
                                <div className="space-y-6">
                                    <h4 className="flex items-center gap-2 text-sm font-bold text-gray-900 uppercase tracking-wider border-b pb-2">
                                        <Palette size={16} className="text-primary" />
                                        Appearance (Pro)
                                    </h4>

                                    <div className="space-y-4 bg-gray-50 p-4 rounded-lg border border-gray-100">
                                        {/* Alignment */}
                                        <div>
                                            <label className="block text-xs font-bold text-gray-700 mb-2">Text Alignment</label>
                                            <div className="flex bg-white rounded-md border border-gray-200 p-1 w-fit">
                                                {(['left', 'center', 'right'] as const).map((align) => (
                                                    <button
                                                        type="button"
                                                        key={align}
                                                        onClick={(e) => { e.preventDefault(); updateSlide(index, { textAlign: align }); }}
                                                        className={`px-4 py-1.5 rounded text-xs font-medium capitalize transition-all ${slide.textAlign === align
                                                            ? 'bg-black text-white shadow-sm'
                                                            : 'text-gray-600 hover:bg-gray-100'
                                                            }`}
                                                    >
                                                        {align}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Colors */}
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-xs font-bold text-gray-700 mb-1">Text Color</label>
                                                <div className="flex items-center gap-2">
                                                    <input
                                                        type="color"
                                                        value={slide.textColor}
                                                        onChange={(e) => updateSlide(index, { textColor: e.target.value })}
                                                        className="w-8 h-8 rounded cursor-pointer border-0 p-0"
                                                    />
                                                    <span className="text-xs font-mono text-gray-500">{slide.textColor}</span>
                                                </div>
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-gray-700 mb-1">Button Color</label>
                                                <div className="flex items-center gap-2">
                                                    <input
                                                        type="color"
                                                        value={slide.buttonColor}
                                                        onChange={(e) => updateSlide(index, { buttonColor: e.target.value })}
                                                        className="w-8 h-8 rounded cursor-pointer border-0 p-0"
                                                    />
                                                    <span className="text-xs font-mono text-gray-500">{slide.buttonColor}</span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Overlay Opacity */}
                                        <div>
                                            <div className="flex justify-between mb-1">
                                                <label className="block text-xs font-bold text-gray-700">Overlay Opacity</label>
                                                <span className="text-xs font-medium text-gray-500">{slide.overlayOpacity}%</span>
                                            </div>
                                            <input
                                                type="range"
                                                min="0"
                                                max="90"
                                                step="5"
                                                value={slide.overlayOpacity}
                                                onChange={(e) => updateSlide(index, { overlayOpacity: parseInt(e.target.value) })}
                                                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary"
                                            />
                                            <p className="text-[10px] text-gray-400 mt-1">Darkens the background image to make text pop.</p>
                                        </div>
                                    </div>

                                    {/* Preview Box */}
                                    <div className="mt-4">
                                        <label className="block text-xs font-bold text-gray-700 mb-2 flex items-center gap-1">
                                            <Eye size={12} /> Live Preview (Approximate)
                                        </label>
                                        <div
                                            className="relative rounded-lg overflow-hidden aspect-[21/9] bg-gray-900 border border-gray-300 shadow-inner flex items-center p-8 bg-cover bg-center transition-all"
                                            style={{
                                                backgroundImage: slide.imageDesktop ? `url(${slide.imageDesktop})` : 'none'
                                            }}
                                        >
                                            <div
                                                className="absolute inset-0 bg-black transition-opacity"
                                                style={{ opacity: slide.overlayOpacity / 100 }}
                                            />
                                            <div
                                                className={`relative z-10 w-full flex flex-col gap-2 ${slide.textAlign === 'center' ? 'items-center text-center' :
                                                    slide.textAlign === 'right' ? 'items-end text-right' : 'items-start text-left'
                                                    }`}
                                            >
                                                <h3 className="text-xl font-black uppercase leading-tight" style={{ color: slide.textColor }}>
                                                    {slide.title || 'YOUR TITLE'}
                                                </h3>
                                                <p className="text-sm font-medium opacity-90 max-w-[80%]" style={{ color: slide.textColor }}>
                                                    {slide.subtitle || 'Your subtitle goes here'}
                                                </p>
                                                <button
                                                    type="button"
                                                    className="px-4 py-1.5 text-xs font-bold uppercase tracking-wider rounded transition-transform mt-2"
                                                    style={{ backgroundColor: slide.buttonColor, color: '#fff' }}
                                                >
                                                    {slide.buttonText}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {banners.length === 0 && (
                <div className="text-center py-12 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50">
                    <p className="text-gray-500 font-medium mb-4">No hero slides added yet.</p>
                    <button
                        type="button"
                        onClick={addSlide}
                        className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-red-700 transition-colors font-bold"
                    >
                        Create First Slide
                    </button>
                </div>
            )}
        </div>
    );
}
