'use client';

import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Phone, Mail, Facebook, Search, ShoppingCart, User, Menu, X, ChevronRight } from 'lucide-react';

import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';

export default function Header() {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const router = useRouter();
  const pathname = usePathname();
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [logo, setLogo] = useState<string | null>(null);
  const [logoType, setLogoType] = useState('image');
  const [logoSvg, setLogoSvg] = useState('');
  const [logoDimensions, setLogoDimensions] = useState({ width: 40, height: 40 });
  const [siteName, setSiteName] = useState('GamingDZ');
  const [siteDescription, setSiteDescription] = useState('BEST GAMING GEAR');
  const [isLogoLoading, setIsLogoLoading] = useState(true);
  const [categories, setCategories] = useState<{ name: string, subcategories: string[] }[]>([]);

  const [contactEmail, setContactEmail] = useState('contact@gamingdz.com');
  const [contactPhone, setContactPhone] = useState('+213 550 00 00 00');

  useEffect(() => {
    // Fetch Settings
    fetch('/api/settings')
      .then(res => res.json())
      .then(data => {
        if (data.logo) setLogo(data.logo);
        if (typeof data.siteName !== 'undefined') setSiteName(data.siteName);
        if (typeof data.siteDescription !== 'undefined') setSiteDescription(data.siteDescription);
        if (data.logoType) setLogoType(data.logoType);
        if (data.logoSvg) setLogoSvg(data.logoSvg);
        if (data.logoWidth && data.logoHeight) {
          setLogoDimensions({ width: data.logoWidth, height: data.logoHeight });
        }

        // Contact Info Logic:
        // 1. Try new array fields (parse JSON)
        // 2. Fallback to legacy fields
        // 3. Fallback to defaults
        const parse = (json: any) => { try { return JSON.parse(json || '[]'); } catch { return []; } };

        const phones = parse(data.contactPhones);
        const emails = parse(data.contactEmails);

        if (phones.length > 0) setContactPhone(phones[0]);
        else if (data.contactPhone) setContactPhone(data.contactPhone);

        if (emails.length > 0) setContactEmail(emails[0]);
        else if (data.contactEmail) setContactEmail(data.contactEmail);
      })
      .catch(err => console.error('Failed to load settings', err))
      .finally(() => setIsLogoLoading(false));

    // Fetch Categories
    fetch('/api/categories')
      .then(res => res.json())
      .then(data => setCategories(data))
      .catch(err => console.error('Failed to load categories', err));
  }, []);

  // Mock Autocomplete Data
  const searchTerms = [
    "RTX 4090", "RTX 4080", "RTX 4070", "RTX 4060",
    "Intel Core i9", "Intel Core i7", "Intel Core i5",
    "AMD Ryzen 9", "AMD Ryzen 7", "AMD Ryzen 5",
    "DDR5 RAM", "DDR4 RAM", "Gaming Mouse", "Mechanical Keyboard",
    "Gaming Monitor", "SSD", "Motherboard", "Gaming Chair"
  ];

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);

    if (value.length > 1) {
      const filtered = searchTerms.filter(term =>
        term.toLowerCase().includes(value.toLowerCase())
      ).slice(0, 5);
      setSuggestions(filtered);
      setShowSuggestions(true);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/shop?q=${encodeURIComponent(searchQuery)}`);
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (term: string) => {
    setSearchQuery(term);
    router.push(`/shop?q=${encodeURIComponent(term)}`);
    setShowSuggestions(false);
  };

  const toggleCategory = (name: string) => {
    setExpandedCategory(expandedCategory === name ? null : name);
  };

  // Full Category Data


  return (
    <header className="w-full flex flex-col relative">
      {/* Top Bar */}
      <div className="bg-white border-b border-gray-100 py-2 hidden md:block">
        <div className="container mx-auto px-4 flex justify-between items-center text-xs text-gray-500">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <Phone size={14} />
              <span>{contactPhone}</span>
            </div>
            <div className="flex items-center gap-1">
              <Mail size={14} />
              <span>{contactEmail}</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Link href="#" className="hover:text-primary transition-colors">
              <Facebook size={14} />
            </Link>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="bg-white py-4 md:py-6">
        <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex justify-between items-center w-full md:w-auto">
            {/* Mobile Menu Button */}
            <button
              className="md:hidden text-black p-2"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <Menu size={24} />
            </button>

            {/* Logo */}
            <Link href="/" className="flex items-center gap-2">
              <div
                className={`flex items-center justify-center font-bold text-xl overflow-hidden transition-all duration-300 ${(!logo || logo === '/images/logo.png') && logoType !== 'svg' ? 'bg-primary rounded-lg text-white' : ''} ${isLogoLoading ? 'opacity-0' : 'opacity-100'}`}
                style={{ width: `${logoDimensions.width}px`, height: `${logoDimensions.height}px` }}
              >
                {logoType === 'svg' && logoSvg ? (
                  <div
                    dangerouslySetInnerHTML={{ __html: logoSvg }}
                    className="w-full h-full [&>svg]:w-full [&>svg]:h-full"
                  />
                ) : logo && logo !== '/images/logo.png' ? (
                  <img src={logo} alt={siteName} className="w-full h-full object-cover" />
                ) : (
                  <span>G</span>
                )}
              </div>
              <div className="hidden sm:block">
                <h1 className="text-2xl font-bold leading-none text-gray-900">{siteName}</h1>
                <p className="text-xs text-gray-500 tracking-widest">{siteDescription}</p>
              </div>
            </Link>

            {/* Mobile Cart Icon */}
            <Link href="/cart" className="md:hidden relative text-black p-2">
              <ShoppingCart size={24} />
              <span className="absolute top-0 right-0 bg-primary text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                0
              </span>
            </Link>
          </div>

          {/* Search Bar */}
          <div className="flex-1 max-w-xl w-full relative z-50">
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="text"
                placeholder="Search for products..."
                value={searchQuery}
                onChange={handleSearchChange}
                onFocus={() => searchQuery.length > 1 && setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                className="w-full border border-gray-300 rounded-full py-2.5 px-5 pr-12 focus:outline-none focus:border-primary transition-colors"
              />
              <button type="submit" className="absolute right-0 top-0 h-full px-5 text-gray-500 hover:text-primary transition-colors">
                <Search size={20} />
              </button>
            </form>

            {/* Autocomplete Dropdown */}
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute top-full left-0 w-full bg-white border border-gray-200 rounded-lg shadow-lg mt-2 overflow-hidden">
                <ul>
                  {suggestions.map((term, index) => (
                    <li
                      key={index}
                      onClick={() => handleSuggestionClick(term)}
                      className="px-5 py-2 hover:bg-gray-50 cursor-pointer text-sm text-gray-700 flex items-center gap-2"
                    >
                      <Search size={14} className="text-gray-400" />
                      {term}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-6">
            {user ? (
              <div className="flex items-center gap-2 hover:text-primary transition-colors cursor-pointer group relative">
                <User size={24} />
                <div className="hidden lg:block text-sm">
                  <p className="text-xs text-gray-500">Welcome</p>
                  <p className="font-semibold">{user.name}</p>
                </div>
                {/* IDK if we want a dropdown here, but for now just a Logout button on hover or click would be nice. 
                    Let's make it a simple clickable div that redirects or a dropdown.
                    For simplicity, let's wrap it in a Link to /account or make it a dropdown.
                */}
                <div className="absolute top-full right-0 w-48 bg-white shadow-xl rounded-lg py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                  <div className="px-4 py-2 border-b border-gray-100">
                    <p className="font-bold text-gray-900">{user.name}</p>
                    <p className="text-xs text-gray-500">{user.email}</p>
                  </div>
                  {user.role === 'admin' && (
                    <Link href="/admin" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-primary">
                      Admin Panel
                    </Link>
                  )}
                  <button onClick={logout} className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50">
                    Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <Link href="/login" className="flex items-center gap-2 hover:text-primary transition-colors">
                <User size={24} />
                <div className="hidden lg:block text-sm">
                  <p className="text-xs text-gray-500">Welcome</p>
                  <p className="font-semibold">Sign In / Register</p>
                </div>
              </Link>
            )}
            <Link href="/cart" className="flex items-center gap-2 hover:text-primary transition-colors relative">
              <div className="relative">
                <ShoppingCart size={24} />
                <span className="absolute -top-2 -right-2 bg-primary text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  0
                </span>
              </div>
              <div className="hidden lg:block text-sm">
                <p className="text-xs text-gray-500">My Cart</p>
                <p className="font-semibold">0.00 DA</p>
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/* Desktop Navigation */}
      <div className="bg-black text-white hidden md:block">
        <div className="container mx-auto px-4">
          <div className="flex items-center">
            {/* Categories Dropdown */}
            <div className="relative group z-40">
              <div className="bg-primary px-6 py-4 flex items-center gap-2 font-bold cursor-pointer hover:bg-red-700 transition-colors w-64">
                <Menu size={20} />
                <span>BROWSE CATEGORIES</span>
              </div>

              {/* Dropdown Menu */}
              <div className="absolute top-full left-0 w-64 bg-white shadow-xl border-t-2 border-primary opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300">
                <ul className="py-0 text-gray-800 relative">
                  {categories.map((cat, idx) => (
                    <li key={idx} className="group/item border-b border-gray-100 last:border-0 relative">
                      <Link
                        href={`/shop?category=${encodeURIComponent(cat.name)}`}
                        className="block px-6 py-3 hover:bg-gray-50 hover:text-primary transition-colors text-sm font-medium flex justify-between items-center"
                      >
                        {cat.name}
                        {cat.subcategories.length > 0 && <span className="text-xs">›</span>}
                      </Link>

                      {/* Submenu */}
                      {cat.subcategories.length > 0 && (
                        <div className="absolute left-full top-0 w-64 bg-white shadow-xl border-l border-gray-100 opacity-0 invisible group-hover/item:opacity-100 group-hover/item:visible transition-all duration-200 min-h-full z-50">
                          <ul className="py-2">
                            {cat.subcategories.map((sub, subIdx) => (
                              <li key={subIdx}>
                                <Link
                                  href={`/shop?category=${encodeURIComponent(cat.name)}&subcategory=${encodeURIComponent(sub)}`}
                                  className="block px-6 py-2 hover:bg-gray-50 hover:text-primary transition-colors text-sm"
                                >
                                  {sub}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Main Menu */}
            <nav className="hidden md:flex items-center gap-8 ml-8">
              <Link href="/" className={`font-semibold hover:text-primary transition-colors text-sm uppercase ${pathname === '/' ? 'text-primary' : ''}`}>Home</Link>
              <Link href="/shop" className={`font-semibold hover:text-primary transition-colors text-sm uppercase ${pathname?.startsWith('/shop') ? 'text-primary' : ''}`}>Shop</Link>
              <Link href="/computer" className={`font-semibold hover:text-primary transition-colors text-sm uppercase ${pathname?.startsWith('/computer') ? 'text-primary' : ''}`}>My Computer</Link>
              <Link href="/contact" className={`font-semibold hover:text-primary transition-colors text-sm uppercase ${pathname === '/contact' ? 'text-primary' : ''}`}>Contact</Link>
            </nav>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      <div className={`fixed inset-0 z-50 flex md:hidden transition-opacity duration-300 ${mobileMenuOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'}`}>
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          onClick={() => setMobileMenuOpen(false)}
        />

        {/* Drawer */}
        <div className={`relative w-[85%] max-w-xs bg-white h-full shadow-2xl overflow-y-auto transition-transform duration-300 ease-out ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          {/* Drawer Header */}
          <div className="bg-black text-white p-6 flex justify-between items-center">
            <Link href="/" onClick={() => setMobileMenuOpen(false)} className="text-2xl font-bold tracking-tighter">
              {siteName.endsWith('Tech') ? (
                <>
                  {siteName.slice(0, -4)}<span className="text-primary">Tech</span>
                </>
              ) : (
                siteName
              )}
            </Link>
            <button onClick={() => setMobileMenuOpen(false)} className="text-white hover:text-primary transition-colors">
              <X size={24} />
            </button>
          </div>

          {/* User Info (Mobile) */}
          <div className="bg-gray-50 p-6 border-b border-gray-100">
            {user ? (
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center text-gray-500">
                  <User size={24} />
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase font-bold">Welcome,</p>
                  <p className="font-bold text-gray-900">{user.name}</p>
                  {user.role === 'admin' && (
                    <Link href="/admin" onClick={() => setMobileMenuOpen(false)} className="text-xs text-primary font-bold block pt-1">
                      Go to Admin Panel
                    </Link>
                  )}
                  <button onClick={() => { logout(); setMobileMenuOpen(false); }} className="text-xs text-red-600 font-medium mt-1">
                    Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <Link href="/login" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center text-gray-500">
                  <User size={24} />
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase font-bold">Welcome</p>
                  <p className="font-bold text-gray-900">Guest User</p>
                  <span className="text-xs text-primary font-medium">Sign In / Register</span>
                </div>
              </Link>
            )}
          </div>

          {/* Navigation Links */}
          <div className="p-6">
            <nav className="flex flex-col gap-6 mb-8">
              <Link href="/" className={`flex items-center gap-4 font-bold hover:text-primary transition-colors ${pathname === '/' ? 'text-primary' : 'text-gray-800'}`} onClick={() => setMobileMenuOpen(false)}>
                <span className="w-8 flex justify-center"><Menu size={20} /></span>
                Home
              </Link>
              <Link href="/shop" className={`flex items-center gap-4 font-bold hover:text-primary transition-colors ${pathname?.startsWith('/shop') ? 'text-primary' : 'text-gray-800'}`} onClick={() => setMobileMenuOpen(false)}>
                <span className="w-8 flex justify-center"><ShoppingCart size={20} /></span>
                Shop
              </Link>
              <Link href="/computer" className={`flex items-center gap-4 font-bold hover:text-primary transition-colors ${pathname?.startsWith('/computer') ? 'text-primary' : 'text-gray-800'}`} onClick={() => setMobileMenuOpen(false)}>
                <span className="w-8 flex justify-center"><Search size={20} /></span>
                My Computer
              </Link>
              <Link href="/contact" className={`flex items-center gap-4 font-bold hover:text-primary transition-colors ${pathname === '/contact' ? 'text-primary' : 'text-gray-800'}`} onClick={() => setMobileMenuOpen(false)}>
                <span className="w-8 flex justify-center"><Phone size={20} /></span>
                Contact
              </Link>
            </nav>

            <div className="border-t border-gray-100 pt-6">
              <h3 className="font-bold text-black mb-6 uppercase text-sm tracking-wider flex items-center gap-2">
                <Menu size={16} className="text-primary" />
                Browse Categories
              </h3>
              <ul className="flex flex-col gap-3">
                {categories.map((cat, idx) => (
                  <li key={idx}>
                    <div
                      className={`flex justify-between items-center py-2 px-3 rounded-lg cursor-pointer transition-colors ${expandedCategory === cat.name ? 'bg-gray-50 text-primary font-bold' : 'hover:bg-gray-50 text-gray-600'}`}
                      onClick={() => toggleCategory(cat.name)}
                    >
                      <span className="text-sm">{cat.name}</span>
                      {cat.subcategories.length > 0 && (
                        <ChevronRight size={14} className={`transition-transform duration-300 ${expandedCategory === cat.name ? 'rotate-90' : ''}`} />
                      )}
                    </div>

                    {/* Mobile Submenu */}
                    <div className={`overflow-hidden transition-all duration-300 ${expandedCategory === cat.name ? 'max-h-96 opacity-100 mt-2' : 'max-h-0 opacity-0'}`}>
                      <ul className="pl-4 border-l-2 border-gray-100 ml-3 space-y-2">
                        {cat.subcategories.map((sub, subIdx) => (
                          <li key={subIdx}>
                            <Link
                              href={`/shop?category=${encodeURIComponent(cat.name)}&subcategory=${encodeURIComponent(sub)}`}
                              className="block text-sm text-gray-500 hover:text-primary py-1"
                              onClick={() => setMobileMenuOpen(false)}
                            >
                              {sub}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Drawer Footer */}
          <div className="bg-gray-50 p-6 border-t border-gray-100 mt-auto">
            <div className="flex flex-col gap-3 text-xs text-gray-500">
              <div className="flex items-center gap-2">
                <Phone size={14} className="text-primary" />
                <span>{contactPhone}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail size={14} className="text-primary" />
                <span>{contactEmail}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
