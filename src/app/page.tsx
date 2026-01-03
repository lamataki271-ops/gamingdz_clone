import Link from "next/link";
import HeroSlider from "@/components/HeroSlider";
import ProductCard from "@/components/ProductCard";
import SectionHeader from "@/components/SectionHeader";
import { prisma } from "@/lib/db";
import { iconMap } from "@/lib/icons";
import { DEFAULT_CATEGORIES } from "@/lib/defaultCategories";

export default async function Home() {


  // Map main categories to icons
  const categoryIcons: Record<string, any> = iconMap;

  // Fetch main categories from DB
  // Fetch Settings for Banners and Categories
  const settings = await prisma.settings.findUnique({ where: { id: 1 } });

  let categories: any[] = [];

  if (settings && (settings as any).featuredCategories && (settings as any).featuredCategories !== '[]') {
    try {
      const dynamicCats = JSON.parse((settings as any).featuredCategories);
      categories = dynamicCats.map((cat: any) => ({
        name: cat.name,
        icon: categoryIcons[cat.icon] || categoryIcons['Monitor'],
        href: cat.link || '#'
      }));
    } catch (e) {
      console.error("Failed to parse dynamic featured categories", e);
    }
  }

  // Fallback to DB categories if no dynamic settings
  if (categories.length === 0) {
    const mainCategories = await prisma.category.findMany();

    // Create a lookup for default icons
    const defaultIconMap = DEFAULT_CATEGORIES.reduce((acc, curr) => {
      acc[curr.name] = curr.icon;
      return acc;
    }, {} as Record<string, string>);

    categories = mainCategories.map(cat => ({
      name: cat.name,
      icon: categoryIcons[defaultIconMap[cat.name]] || categoryIcons['Monitor'],
      href: `/shop?category=${encodeURIComponent(cat.name)}`
    }));
  }

  // Fetch Featured Products
  // 1. Try to get products marked as featured
  // Use Raw SQL to bypass stale Prisma Client validation
  let featuredProductsList = await prisma.$queryRaw<any[]>`
    SELECT * FROM Product WHERE isFeatured = 1 ORDER BY createdAt DESC LIMIT 8
  `;

  // 2. Fallback: If no products are featured, show latest products
  if (featuredProductsList.length === 0) {
    featuredProductsList = await prisma.$queryRaw<any[]>`
      SELECT * FROM Product WHERE stock > 0 ORDER BY createdAt DESC LIMIT 8
    `;
  }

  const featuredProducts = featuredProductsList.map(p => ({
    id: Number(p.id),
    title: p.title,
    price: p.price,
    oldPrice: p.oldPrice || undefined,
    image: p.image,
    category: p.category,
    subcategory: p.subcategory,
    brand: p.brand
  }));

  // Fetch Brands (Distinct)
  const brandsData = await prisma.product.findMany({
    select: { brand: true },
    distinct: ['brand'],
    take: 10
  });
  const brands = brandsData.map(b => b.brand);


  // Settings already fetched above
  // const settings = await prisma.settings.findUnique({ where: { id: 1 } });
  // const settings = await prisma.settings.findUnique({ where: { id: 1 } });
  let promoBanners: any[] = [];
  try {
    if (settings && (settings as any).promoBanners) {
      promoBanners = JSON.parse((settings as any).promoBanners);
    }
  } catch (e) {
    console.error("Failed to parse promo banners", e);
  }

  return (
    <div className="bg-white pb-16">
      <HeroSlider />

      <div className="container mx-auto px-4 py-12">
        {/* Featured Subcategories */}
        <SectionHeader title="FEATURED SUBCATEGORY" />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-16">
          {categories.map((cat, idx) => (
            <Link key={idx} href={cat.href} className="border border-gray-200 p-6 flex flex-col items-center justify-center gap-4 hover:border-primary hover:shadow-lg transition-all cursor-pointer group">
              <cat.icon size={48} className="text-gray-400 group-hover:text-primary transition-colors" />
              <span className="font-bold text-sm uppercase group-hover:text-primary transition-colors">{cat.name}</span>
            </Link>
          ))}
        </div>

        {/* Featured Products */}
        <SectionHeader title="FEATURED PRODUCTS" link="/shop" />
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-16">
          {featuredProducts.length > 0 ? (
            featuredProducts.map((product) => (
              <ProductCard
                key={product.id}
                id={product.id}
                title={product.title}
                price={product.price}
                oldPrice={product.oldPrice}
                image={product.image}
                category={product.category}
                subcategory={product.subcategory}
                brand={product.brand}
              />
            ))
          ) : (
            <div className="col-span-full text-center py-12 text-gray-500">
              No featured products available at the moment.
            </div>
          )}
        </div>

        {/* Promo Banners */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
          {promoBanners.length > 0 && (promoBanners[0].title || promoBanners[0].image) ? (
            promoBanners.slice(0, 2).map((banner: any, index: number) => (
              <div key={index} className="relative h-64 bg-gray-100 overflow-hidden group">
                {banner.image ? (
                  <img src={banner.image} alt={banner.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <div className="w-full h-full bg-gray-200" />
                )}
                <div className="absolute inset-0 bg-black/20 flex flex-col justify-center p-8">
                  <h3 className="text-white text-3xl font-bold mb-2 uppercase">{banner.title}</h3>
                  <p className="text-white mb-4">{banner.subtitle}</p>
                  <Link href={banner.link || '#'} className="w-fit bg-primary text-white px-6 py-2 font-bold uppercase hover:bg-red-700 transition-colors">{banner.buttonText || 'SHOP NOW'}</Link>
                </div>
              </div>
            ))
          ) : (
            /* Default Fallback Banners */
            <>
              <div className="relative h-64 bg-gray-100 overflow-hidden group">
                <img src="/banner-chair.jpg" alt="Gaming Chairs" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-black/20 flex flex-col justify-center p-8">
                  <h3 className="text-white text-3xl font-bold mb-2">COMFORT ZONE</h3>
                  <p className="text-white mb-4">Premium Gaming Chairs</p>
                  <Link href="/shop?category=CHAISE%20%26%20BUREAU" className="w-fit bg-primary text-white px-6 py-2 font-bold uppercase hover:bg-red-700 transition-colors">Shop Now</Link>
                </div>
              </div>
              <div className="relative h-64 bg-gray-100 overflow-hidden group">
                <img src="/banner-monitor.jpg" alt="Monitors" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-black/20 flex flex-col justify-center p-8">
                  <h3 className="text-white text-3xl font-bold mb-2">VISUAL EXCELLENCE</h3>
                  <p className="text-white mb-4">High Refresh Rate Monitors</p>
                  <Link href="/shop?category=MONITEURS" className="w-fit bg-white text-black px-6 py-2 font-bold uppercase hover:bg-gray-200 transition-colors">Shop Now</Link>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Featured Brands */}
        <SectionHeader title="FEATURED BRANDS" />
        <div className="flex flex-wrap justify-center gap-8 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
          {brands.length > 0 ? brands.map((brand, idx) => (
            <Link href={`/shop?brand=${brand}`} key={idx} className="text-2xl font-bold text-gray-400 border border-gray-200 px-8 py-4 hover:text-primary hover:border-primary transition-colors">
              {brand}
            </Link>
          )) : (
            <p className="text-gray-400">No brands found.</p>
          )}
        </div>
      </div>
    </div>
  );
}
