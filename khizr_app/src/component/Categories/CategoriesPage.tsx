'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, ChevronRight, ArrowLeft } from 'lucide-react';
import Navbar from '../layout/Web_navbar';

const categories = [
  { id: 'fashion', name: 'Fashion & Clothing', icon: '👕', count: '2.4K+ products', color: 'from-pink-500 to-rose-600', image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&auto=format&fit=crop&q=80' },
  { id: 'electronics', name: 'Electronics', icon: '💻', count: '1.8K+ products', color: 'from-blue-500 to-indigo-600', image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400&auto=format&fit=crop&q=80' },
  { id: 'footwear', name: 'Footwear', icon: '👟', count: '950+ products', color: 'from-orange-500 to-red-600', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&auto=format&fit=crop&q=80' },
  { id: 'mobiles', name: 'Mobiles & Tablets', icon: '📱', count: '600+ products', color: 'from-emerald-500 to-teal-600', image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&auto=format&fit=crop&q=80' },
  { id: 'home', name: 'Home & Furniture', icon: '🏠', count: '3.2K+ products', color: 'from-amber-500 to-yellow-600', image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&auto=format&fit=crop&q=80' },
  { id: 'beauty', name: 'Beauty & Personal Care', icon: '💄', count: '1.1K+ products', color: 'from-purple-500 to-violet-600', image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400&auto=format&fit=crop&q=80' },
  { id: 'sports', name: 'Sports & Fitness', icon: '⚽', count: '800+ products', color: 'from-green-500 to-emerald-600', image: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=400&auto=format&fit=crop&q=80' },
  { id: 'watches', name: 'Watches & Accessories', icon: '⌚', count: '450+ products', color: 'from-slate-600 to-gray-800', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&auto=format&fit=crop&q=80' },
  { id: 'books', name: 'Books & Stationery', icon: '📚', count: '5K+ products', color: 'from-cyan-500 to-blue-600', image: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&auto=format&fit=crop&q=80' },
  { id: 'grocery', name: 'Grocery & Food', icon: '🛒', count: '2.1K+ products', color: 'from-lime-500 to-green-600', image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&auto=format&fit=crop&q=80' },
  { id: 'kids', name: "Kids & Baby", icon: '🧸', count: '1.4K+ products', color: 'from-pink-400 to-fuchsia-500', image: 'https://images.unsplash.com/photo-1612198188060-c7c2a3b66eae?w=400&auto=format&fit=crop&q=80' },
  { id: 'automotive', name: 'Automotive', icon: '🚗', count: '320+ products', color: 'from-red-600 to-orange-700', image: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=400&auto=format&fit=crop&q=80' },
];

export default function CategoriesPage() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const filtered = categories.filter(c => c.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 mobile-nav-safe animate-fade-in">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900 mb-1">All Categories</h1>
          <p className="text-slate-500 text-sm">Browse {categories.length} categories</p>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search categories..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
          />
        </div>

        {/* Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map(cat => (
            <button
              key={cat.id}
              onClick={() => router.push(`/home?category=${cat.id}`)}
              className="group bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 text-left"
            >
              <div className="relative h-32 overflow-hidden">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  onError={(e) => { (e.target as HTMLImageElement).src = '/images/khizr.png'; }}
                />
                <div className={`absolute inset-0 bg-gradient-to-t ${cat.color} opacity-50`} />
                <span className="absolute top-3 left-3 text-2xl">{cat.icon}</span>
              </div>
              <div className="p-3">
                <h3 className="font-semibold text-slate-900 text-sm leading-tight line-clamp-1">{cat.name}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{cat.count}</p>
              </div>
            </button>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-16">
            <div className="text-5xl mb-4">🔍</div>
            <p className="text-slate-500">No categories found for "{search}"</p>
          </div>
        )}
      </div>
    </div>
  );
}
