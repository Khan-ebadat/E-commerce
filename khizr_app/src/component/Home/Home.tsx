'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Footer from '../layout/Footer';
import ProductDetailPage from '../ProductDetailPage/ProductDetail';
import Navbar from '../layout/Web_navbar';
import WebFooter from '../layout/Web_footer';
import { createSupabaseBrowserClient } from '../../../lib/supabase';
import { useCart } from '../../context/CartContext';

// ─── Interfaces ───────────────────────────────────────────────────────────────
interface Category {
  id: string;
  name: string;
  icon: string;
}

interface Product {
  id: string;
  name: string;
  image: string;
  price: string;
  originalPrice?: string;
  discount?: string;
  rating: number;
  reviews: number;
  tag?: string;
  description?: string;
  colors?: { id: string; hex: string; }[];
  sizes?: string[];
  material?: string;
  fit?: string;
  length?: string;
  occasion?: string;
  pattern?: string;
}

interface DealOfTheDayItem {
  id: string;
  type: string;
  image: string;
  discountRange: string;
}

// ─── Default Data ─────────────────────────────────────────────────────────────
const DEFAULT_CATEGORIES = [
  { id: 'cat-1', name: 'Mobiles', icon: '📱' },
  { id: 'cat-2', name: 'Fashion', icon: '👕' },
  { id: 'cat-3', name: 'Electronics', icon: '💻' },
  { id: 'cat-4', name: 'Footwear', icon: '👟' },
  { id: 'cat-5', name: 'Home', icon: '🏠' },
  { id: 'cat-6', name: 'Beauty', icon: '💄' },
  { id: 'cat-7', name: 'Sports', icon: '⚽' }
];

const DEFAULT_ADS = [
  'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1441984969733-543577a4e9ef?w=1200&auto=format&fit=crop&q=80'
];

const DEFAULT_DEALS = [
  { id: 'deal-1', type: 'Footwear', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&auto=format&fit=crop&q=80', discountRange: '40-70% OFF' },
  { id: 'deal-2', type: 'Smartphones', image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&auto=format&fit=crop&q=80', discountRange: 'Min 20% OFF' },
  { id: 'deal-3', type: 'Watches', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&auto=format&fit=crop&q=80', discountRange: 'Up to 50% OFF' },
  { id: 'deal-4', type: 'Headphones', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&auto=format&fit=crop&q=80', discountRange: 'Flat 30% OFF' }
];

const DEFAULT_PRODUCTS = [
  {
    id: 'prod-1',
    name: 'Classic Casual Denim Shirt',
    image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&auto=format&fit=crop&q=80',
    price: '$29.99',
    originalPrice: '$49.99',
    discount: '40% OFF',
    rating: 4.5,
    reviews: 128,
    tag: 'Trending',
    description: 'A premium quality denim shirt designed for everyday comfort and sleek look. Made from 100% breathable organic cotton.',
    colors: [{ id: 'blue', hex: '#3b82f6' }, { id: 'indigo', hex: '#6366f1' }],
    sizes: ['S', 'M', 'L', 'XL'],
    material: '100% Organic Cotton',
    fit: 'Regular Fit',
    occasion: 'Casual'
  },
  {
    id: 'prod-2',
    name: 'Red Running Sport Sneakers',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80',
    price: '$59.99',
    originalPrice: '$99.99',
    discount: '40% OFF',
    rating: 4.8,
    reviews: 320,
    tag: 'Hot',
    description: 'Lightweight performance running shoes featuring advanced cushioning tech and high traction grip rubber sole.',
    colors: [{ id: 'red', hex: '#ef4444' }, { id: 'black', hex: '#000000' }],
    sizes: ['7', '8', '9', '10'],
    material: 'Mesh & Rubber',
    fit: 'Athletic Fit',
    occasion: 'Sports / Outdoor'
  },
  {
    id: 'prod-3',
    name: 'Premium Wireless Noise-Cancelling Headphones',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80',
    price: '$89.99',
    originalPrice: '$149.99',
    discount: '40% OFF',
    rating: 4.7,
    reviews: 84,
    tag: 'Best Seller',
    description: 'Immersive sound experience with industry-leading active noise cancellation. Up to 40 hours of playtime per charge.',
    colors: [{ id: 'black', hex: '#111827' }, { id: 'silver', hex: '#e5e7eb' }],
    sizes: ['One Size'],
    material: 'Aluminium & Leather',
    fit: 'Over-ear',
    occasion: 'Daily Use'
  },
  {
    id: 'prod-4',
    name: 'Minimalist Slim Leather Wallet',
    image: 'https://images.unsplash.com/photo-1627123424538-76afeaf8718b?w=600&auto=format&fit=crop&q=80',
    price: '$19.99',
    originalPrice: '$29.99',
    discount: '33% OFF',
    rating: 4.3,
    reviews: 56,
    tag: 'Classic',
    description: 'Handcrafted genuine leather wallet with RFID blocking technology, featuring a super slim profile that fits perfectly.',
    colors: [{ id: 'brown', hex: '#78350f' }, { id: 'black', hex: '#000000' }],
    sizes: ['Standard'],
    material: '100% Genuine Leather',
    fit: 'Slim Profile',
    occasion: 'Formal / Casual'
  },
  {
    id: 'prod-5',
    name: 'Smart Fitness Tracker Watch v2',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80',
    price: '$129.99',
    originalPrice: '$199.99',
    discount: '35% OFF',
    rating: 4.6,
    reviews: 215,
    tag: 'New Launch',
    description: 'Track your daily steps, heart rate, blood oxygen levels, and sleeping patterns. Features built-in GPS and premium metal finish.',
    colors: [{ id: 'silver', hex: '#9ca3af' }, { id: 'black', hex: '#111827' }],
    sizes: ['Active Band'],
    material: 'Stainless Steel & Silicone',
    fit: 'Adjustable',
    occasion: 'Fitness / Lifestyle'
  },
  {
    id: 'prod-6',
    name: 'Unisex Retro Round Sunglasses',
    image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600&auto=format&fit=crop&q=80',
    price: '$14.99',
    originalPrice: '$24.99',
    discount: '40% OFF',
    rating: 4.4,
    reviews: 42,
    tag: 'Summer Special',
    description: 'Polarized sunglasses providing 100% UV protection. Features a durable lightweight metal frame and vintage-inspired aesthetic.',
    colors: [{ id: 'gold', hex: '#d97706' }, { id: 'black', hex: '#000000' }],
    sizes: ['One Size'],
    material: 'Metal & Polycarbonate',
    fit: 'Standard Fit',
    occasion: 'Outdoor / Travel'
  },
  {
    id: 'prod-7',
    name: 'Ultra-Comfort Knit Sports Sneakers',
    image: 'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=600&auto=format&fit=crop&q=80',
    price: '$45.00',
    originalPrice: '$75.00',
    discount: '40% OFF',
    rating: 4.6,
    reviews: 95,
    tag: 'Comfort First',
    description: 'Premium sports shoes made with highly breathable knit mesh and flexible shock-absorbing memory foam soles.',
    colors: [{ id: 'grey', hex: '#6b7280' }, { id: 'white', hex: '#ffffff' }],
    sizes: ['8', '9', '10'],
    material: 'Knit & TPU',
    fit: 'Flexible Fit',
    occasion: 'Gym / Running'
  },
  {
    id: 'prod-8',
    name: 'Water-Resistant Outdoor Travel Backpack',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&auto=format&fit=crop&q=80',
    price: '$34.99',
    originalPrice: '$59.99',
    discount: '41% OFF',
    rating: 4.5,
    reviews: 110,
    tag: 'Adventure',
    description: 'A spacious 35L heavy-duty travel backpack with multiple compartments, dedicated 15.6 inch laptop sleeve, and ergonomic back support.',
    colors: [{ id: 'green', hex: '#16a34a' }, { id: 'grey', hex: '#374151' }],
    sizes: ['35L'],
    material: 'Nylon & Polyester',
    fit: 'Ergonomic Straps',
    occasion: 'Hiking / Travel'
  }
];

// ─── Star Rating Component ────────────────────────────────────────────────────
const StarRating = ({ rating, reviews }: { rating: number; reviews: number }) => {
  const fullStars = Math.floor(rating);
  const hasHalf = rating % 1 >= 0.5;
  return (
    <div className="flex items-center gap-1 mt-1.5">
      <div className="flex">
        {[1, 2, 3, 4, 5].map((star) => (
          <svg
            key={star}
            className={`w-3.5 h-3.5 ${star <= fullStars ? 'text-amber-400' : star === fullStars + 1 && hasHalf ? 'text-amber-300' : 'text-gray-300'}`}
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
      </div>
      <span className="text-xs text-gray-500">({reviews})</span>
    </div>
  );
};

// ─── Product Card Component ───────────────────────────────────────────────────
interface ProductCardProps {
  product: Product;
  onClick: () => void;
  wishlisted: boolean;
  onWishlistToggle: (e: React.MouseEvent) => void;
  onAddToCart: (e: React.MouseEvent) => void;
  compact?: boolean;
}

const ProductCard = ({ product, onClick, wishlisted, onWishlistToggle, onAddToCart, compact }: ProductCardProps) => (
  <div
    onClick={onClick}
    className={`group relative bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer border border-gray-100 hover:border-blue-100 flex flex-col ${compact ? 'flex-shrink-0 w-44 sm:w-52 md:w-60 lg:w-auto' : ''}`}
  >
    {/* Image Container */}
    <div className="relative overflow-hidden">
      <img
        src={product.image}
        alt={product.name}
        className={`w-full object-cover transition-transform duration-500 group-hover:scale-105 ${compact ? 'h-36 lg:h-52' : 'h-48 sm:h-56'}`}
        onError={(e) => { (e.target as HTMLImageElement).src = '/images/khizr.png'; }}
      />
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

      {/* Tag Badge */}
      {product.tag && (
        <span className="absolute top-2.5 left-2.5 bg-gradient-to-r from-red-500 to-orange-500 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-md">
          {product.tag}
        </span>
      )}

      {/* Discount Badge */}
      {product.discount && (
        <span className="absolute bottom-2.5 left-2.5 bg-emerald-500 text-white text-xs font-semibold px-2 py-0.5 rounded-md shadow">
          {product.discount}
        </span>
      )}

      {/* Wishlist Button */}
      <button
        className={`absolute top-2.5 right-2.5 w-8 h-8 flex items-center justify-center rounded-full shadow-md transition-all duration-200 ${wishlisted ? 'bg-red-500 text-white' : 'bg-white/90 text-gray-400 hover:text-red-500'}`}
        onClick={onWishlistToggle}
        aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
      >
        <svg className="w-4 h-4" fill={wishlisted ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
      </button>
    </div>

    {/* Card Body */}
    <div className="p-3 flex flex-col flex-grow">
      <h3 className="text-sm font-semibold text-gray-800 leading-snug line-clamp-2 mb-1 group-hover:text-blue-600 transition-colors">
        {product.name}
      </h3>

      <div className="flex items-baseline gap-1.5 mt-auto">
        <span className="text-base font-bold text-gray-900">{product.price}</span>
        {product.originalPrice && (
          <span className="text-xs text-gray-400 line-through">{product.originalPrice}</span>
        )}
      </div>

      <StarRating rating={product.rating} reviews={product.reviews} />

      <button
        onClick={onAddToCart}
        className="mt-2.5 w-full bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-xs font-semibold py-2 rounded-xl transition-all duration-200 shadow-sm hover:shadow-md"
      >
        Add to Cart
      </button>
    </div>
  </div>
);

// ─── Section Header Component ─────────────────────────────────────────────────
const SectionHeader = ({ title, onViewAll }: { title: string; onViewAll: () => void }) => (
  <div className="flex justify-between items-center mb-4">
    <h2 className="text-lg lg:text-xl font-bold text-gray-900 flex items-center gap-2">
      <span className="inline-block w-1 h-6 bg-gradient-to-b from-blue-500 to-blue-700 rounded-full" />
      {title}
    </h2>
    <button
      onClick={onViewAll}
      className="text-sm font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1 transition-colors"
    >
      View All
      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
      </svg>
    </button>
  </div>
);

// ─── Main Component ───────────────────────────────────────────────────────────
const App: React.FC = () => {
  const router = useRouter();
  const { addToCart } = useCart();

  const [currentAdIndex, setCurrentAdIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [wishlistedIds, setWishlistedIds] = useState<Set<string>>(new Set());
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(() => {
    if (typeof window !== 'undefined') {
      const savedProduct = localStorage.getItem('selectedProduct');
      try {
        return savedProduct ? JSON.parse(savedProduct) : null;
      } catch (e) {
        console.error('Failed to parse selected product from localStorage:', e);
        return null;
      }
    }
    return null;
  });

  // Data from Supabase (with defaults)
  const [categories, setCategories] = useState<Category[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [dealOfTheDayItems, setDealOfTheDayItems] = useState<DealOfTheDayItem[]>([]);
  const [advertisements, setAdvertisements] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const supabase = createSupabaseBrowserClient();

  // ── Fetch Data ──────────────────────────────────────────────────────────────
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const { data: categoriesData } = await supabase
          .from('categories')
          .select('id, name, icon')
          .eq('is_active', true)
          .order('display_order');

        setCategories(categoriesData && categoriesData.length > 0 ? categoriesData : DEFAULT_CATEGORIES);

        const { data: productsData } = await supabase
          .from('products')
          .select('*')
          .eq('is_active', true)
          .order('created_at', { ascending: false });

        if (productsData && productsData.length > 0) {
          const mapped = (productsData as any[]).map((p: any) => ({
            id: p.id,
            name: p.name,
            image: p.image_url || '/images/khizr.png',
            price: `$${Number(p.price).toFixed(2)}`,
            originalPrice: p.original_price ? `$${Number(p.original_price).toFixed(2)}` : undefined,
            discount: p.discount_percent ? `${p.discount_percent}% OFF` : undefined,
            rating: Number(p.avg_rating) || 0,
            reviews: p.review_count || 0,
            tag: p.tag || undefined,
            description: p.description || undefined,
            colors: (p.colors as { id: string; hex: string }[]) || [],
            sizes: (p.sizes as string[]) || [],
            material: p.material || undefined,
            fit: p.fit || undefined,
            length: p.length || undefined,
            occasion: p.occasion || undefined,
            pattern: p.pattern || undefined,
          }));
          setAllProducts(mapped);
        } else {
          setAllProducts(DEFAULT_PRODUCTS);
        }

        const { data: dealsData } = await supabase
          .from('deals_of_the_day')
          .select('*')
          .eq('is_active', true)
          .order('display_order');

        if (dealsData && dealsData.length > 0) {
          setDealOfTheDayItems((dealsData as any[]).map((d: any) => ({
            id: d.id,
            type: d.type || '',
            image: d.image_url || '/images/khizr.png',
            discountRange: d.discount_range || '',
          })));
        } else {
          setDealOfTheDayItems(DEFAULT_DEALS);
        }

        const { data: adsData } = await supabase
          .from('advertisements')
          .select('*')
          .eq('is_active', true)
          .order('display_order');

        setAdvertisements(
          adsData && adsData.length > 0
            ? (adsData as any[]).map((a: any) => a.image_url)
            : DEFAULT_ADS
        );
      } catch (err) {
        console.error('Error fetching data, using defaults:', err);
        setCategories(DEFAULT_CATEGORIES);
        setAllProducts(DEFAULT_PRODUCTS);
        setDealOfTheDayItems(DEFAULT_DEALS);
        setAdvertisements(DEFAULT_ADS);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  // ── Persist selected product ────────────────────────────────────────────────
  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (selectedProduct) {
        localStorage.setItem('selectedProduct', JSON.stringify(selectedProduct));
      } else {
        localStorage.removeItem('selectedProduct');
      }
    }
  }, [selectedProduct]);

  // ── Ad carousel auto-slide ──────────────────────────────────────────────────
  useEffect(() => {
    if (advertisements.length === 0) return;
    const interval = setInterval(() => {
      setCurrentAdIndex((prev) => (prev + 1) % advertisements.length);
    }, 3500);
    return () => clearInterval(interval);
  }, [advertisements.length]);

  // ── Deal of the Day countdown ───────────────────────────────────────────────
  const [timeLeft, setTimeLeft] = useState({ hours: 11, minutes: 15, seconds: 4 });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        let { hours, minutes, seconds } = prev;
        if (seconds > 0) { seconds--; }
        else {
          seconds = 59;
          if (minutes > 0) { minutes--; }
          else {
            minutes = 59;
            if (hours > 0) { hours--; }
            else { clearInterval(timer); }
          }
        }
        return { hours, minutes, seconds };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // ── Search & Display Logic ──────────────────────────────────────────────────
  const filteredProducts = allProducts.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const displayHotSelling = searchQuery === '' ? allProducts.slice(4, 8) : filteredProducts.slice(0, 4);
  const displayRecommended = searchQuery === '' ? allProducts.slice(8, 12) : filteredProducts.slice(4, 8);

  // ── Handlers ────────────────────────────────────────────────────────────────
  const handleProductClick = (productId: string) => {
    const product = allProducts.find(p => p.id === productId);
    if (product) setSelectedProduct(product);
  };

  const handleBackToHome = () => setSelectedProduct(null);

  const toggleWishlist = (e: React.MouseEvent, productId: string) => {
    e.stopPropagation();
    setWishlistedIds(prev => {
      const next = new Set(prev);
      next.has(productId) ? next.delete(productId) : next.add(productId);
      return next;
    });
  };

  const handleAddToCart = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    const priceNum = parseFloat(product.price.replace('$', '')) || 0;
    addToCart({
      id: product.id,
      name: product.name,
      price: priceNum,
      quantity: 1,
      image: product.image,
      product_id: product.id,
    });
  };

  const prevAd = () => setCurrentAdIndex(prev => (prev - 1 + advertisements.length) % advertisements.length);
  const nextAd = () => setCurrentAdIndex(prev => (prev + 1) % advertisements.length);

  // ── Early Returns ───────────────────────────────────────────────────────────
  if (selectedProduct) {
    return <ProductDetailPage product={selectedProduct} onBack={handleBackToHome} />;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500 font-medium">Loading…</p>
        </div>
      </div>
    );
  }

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50 font-sans flex flex-col">
      {/* Single Navbar — handles both mobile and desktop internally */}
      <Navbar />

      <main className="flex-grow px-4 py-6 lg:px-8 lg:container lg:mx-auto">

        {/* ── Search Bar ────────────────────────────────────────────────────── */}
        <div className="mb-6 lg:mb-8">
          <div className="relative max-w-2xl mx-auto">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              placeholder="Search for products, brands and more…"
              className="w-full pl-12 pr-5 py-3.5 rounded-2xl bg-white border border-gray-200 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-800 placeholder-gray-400 text-sm transition"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-4 flex items-center text-gray-400 hover:text-gray-600"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* ── Main Content ──────────────────────────────────────────────────── */}
        {searchQuery === '' ? (
          <>
            {/* Categories */}
            <section className="mb-6 bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
              <SectionHeader title="Shop by Category" onViewAll={() => router.push('/categories')} />
              <div className="flex overflow-x-auto space-x-4 pb-2 scrollbar-hide lg:grid lg:grid-cols-7 lg:space-x-0 lg:gap-4">
                {categories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => router.push(`/categories?q=${encodeURIComponent(category.name)}`)}
                    className="flex-shrink-0 flex flex-col items-center w-20 lg:w-auto group"
                  >
                    <div className="w-14 h-14 lg:w-18 lg:h-18 bg-gradient-to-br from-blue-50 to-indigo-100 rounded-2xl flex items-center justify-center mb-2 shadow-sm group-hover:shadow-md group-hover:from-blue-100 group-hover:to-indigo-200 transition-all duration-200">
                      <span className="text-2xl lg:text-3xl">{category.icon}</span>
                    </div>
                    <p className="text-xs font-medium text-gray-600 text-center group-hover:text-blue-600 transition-colors">{category.name}</p>
                  </button>
                ))}
              </div>
            </section>

            {/* Ad Carousel + Deal of the Day */}
            <div className="lg:grid lg:grid-cols-3 lg:gap-6 mb-6">

              {/* Advertisement Carousel */}
              {advertisements.length > 0 && (
                <section className="mb-6 lg:mb-0 lg:col-span-2 relative rounded-2xl overflow-hidden shadow-md bg-gray-200 group">
                  <div className="relative w-full h-52 lg:h-80">
                    {advertisements.map((ad, index) => (
                      <img
                        key={index}
                        src={ad}
                        alt={`Advertisement ${index + 1}`}
                        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${currentAdIndex === index ? 'opacity-100' : 'opacity-0'}`}
                        onError={(e) => { (e.target as HTMLImageElement).src = '/images/khizr.png'; }}
                      />
                    ))}

                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />

                    {/* Arrow Controls */}
                    <button
                      onClick={prevAd}
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/80 hover:bg-white rounded-full flex items-center justify-center shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                      aria-label="Previous"
                    >
                      <svg className="w-4 h-4 text-gray-800" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                      </svg>
                    </button>
                    <button
                      onClick={nextAd}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/80 hover:bg-white rounded-full flex items-center justify-center shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                      aria-label="Next"
                    >
                      <svg className="w-4 h-4 text-gray-800" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                      </svg>
                    </button>

                    {/* Dot Indicators */}
                    <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2">
                      {advertisements.map((_, index) => (
                        <button
                          key={index}
                          onClick={() => setCurrentAdIndex(index)}
                          className={`transition-all duration-300 rounded-full ${currentAdIndex === index ? 'w-6 h-2.5 bg-white' : 'w-2.5 h-2.5 bg-white/50 hover:bg-white/75'}`}
                          aria-label={`Go to slide ${index + 1}`}
                        />
                      ))}
                    </div>
                  </div>
                </section>
              )}

              {/* Deal of the Day */}
              <section className="mb-6 lg:mb-0 bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex justify-between items-center mb-3">
                  <h2 className="text-base lg:text-lg font-bold text-gray-900 flex items-center gap-1.5">
                    <span className="text-red-500">🔥</span> Deal of the Day
                  </h2>
                  <button
                    onClick={() => router.push('/deals')}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-800"
                  >
                    View All →
                  </button>
                </div>

                {/* Countdown Timer */}
                <div className="flex justify-center items-center mb-4 gap-2">
                  {['hours', 'minutes', 'seconds'].map((unit, i) => (
                    <React.Fragment key={unit}>
                      <div className="bg-gradient-to-b from-red-500 to-red-600 text-white rounded-xl px-3 py-2 text-center min-w-[48px] shadow-sm">
                        <span className="block text-xl font-bold leading-none">
                          {String(timeLeft[unit as keyof typeof timeLeft]).padStart(2, '0')}
                        </span>
                        <span className="block text-[10px] font-medium opacity-90 mt-0.5">{unit.slice(0, 3).toUpperCase()}</span>
                      </div>
                      {i < 2 && <span className="text-red-500 text-xl font-bold">:</span>}
                    </React.Fragment>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {dealOfTheDayItems.slice(0, 4).map((item) => (
                    <div
                      key={item.id}
                      className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
                    >
                      <div className="h-24 overflow-hidden">
                        <img
                          src={item.image}
                          alt={item.type}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                          onError={(e) => { (e.target as HTMLImageElement).src = '/images/khizr.png'; }}
                        />
                      </div>
                      <div className="p-2 text-center">
                        <p className="text-xs font-semibold text-gray-800 truncate">{item.type}</p>
                        <span className="inline-block mt-1 bg-gradient-to-r from-red-500 to-orange-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                          {item.discountRange}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Hot Selling Footwear */}
            {displayHotSelling.length > 0 && (
              <section className="mb-6 bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                <SectionHeader title="Hot Selling Footwear" onViewAll={() => router.push('/categories?q=Footwear')} />
                <div className="flex overflow-x-auto space-x-4 pb-2 scrollbar-hide lg:grid lg:grid-cols-4 lg:space-x-0 lg:gap-4">
                  {displayHotSelling.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      compact
                      onClick={() => handleProductClick(product.id)}
                      wishlisted={wishlistedIds.has(product.id)}
                      onWishlistToggle={(e) => toggleWishlist(e, product.id)}
                      onAddToCart={(e) => handleAddToCart(e, product)}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Recommended for You */}
            {displayRecommended.length > 0 && (
              <section className="mb-6 bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                <SectionHeader title="Recommended for You" onViewAll={() => router.push('/products')} />
                <div className="flex overflow-x-auto space-x-4 pb-2 scrollbar-hide lg:grid lg:grid-cols-4 lg:space-x-0 lg:gap-4">
                  {displayRecommended.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      compact
                      onClick={() => handleProductClick(product.id)}
                      wishlisted={wishlistedIds.has(product.id)}
                      onWishlistToggle={(e) => toggleWishlist(e, product.id)}
                      onAddToCart={(e) => handleAddToCart(e, product)}
                    />
                  ))}
                </div>
              </section>
            )}
          </>
        ) : (
          /* ── Search Results ─────────────────────────────────────────────── */
          <section className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base lg:text-lg font-bold text-gray-900">
                Results for &ldquo;<span className="text-blue-600">{searchQuery}</span>&rdquo;
              </h2>
              <span className="text-sm text-gray-500">{filteredProducts.length} found</span>
            </div>

            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onClick={() => handleProductClick(product.id)}
                    wishlisted={wishlistedIds.has(product.id)}
                    onWishlistToggle={(e) => toggleWishlist(e, product.id)}
                    onAddToCart={(e) => handleAddToCart(e, product)}
                  />
                ))}
              </div>
            ) : (
              <div className="py-16 flex flex-col items-center text-center">
                <svg className="w-16 h-16 text-gray-300 mb-4" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <p className="text-gray-500 font-medium text-lg">No products found</p>
                <p className="text-gray-400 text-sm mt-1">Try a different search term</p>
              </div>
            )}
          </section>
        )}
      </main>

      {/* Mobile Footer */}
      <div className="md:hidden">
        <Footer />
      </div>

      <WebFooter />
    </div>
  );
};

export default App;