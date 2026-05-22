'use client';
import React, { useState, useRef, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Bell, ShoppingCart, Home, Package, Grid3X3, UserCircle, Heart, Settings, LogOut, ChevronDown, Menu, X, Search, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

interface NavbarProps {
  title?: string;
}

const Navbar: React.FC<NavbarProps> = ({ title = 'Khizr' }) => {
  const router = useRouter();
  const pathname = usePathname() || '/home';
  const { user, profile, signOut } = useAuth();
  const { cartItems } = useCart();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const userName = profile?.first_name && profile?.last_name 
    ? `${profile.first_name} ${profile.last_name}` 
    : profile?.first_name || user?.email?.split('@')[0] || 'User';
  const userEmail = profile?.email || user?.email || '';
  const userInitial = userName.charAt(0).toUpperCase();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const go = (path: string) => {
    setIsMenuOpen(false);
    setIsProfileOpen(false);
    router.push(path);
  };

  const handleSignOut = async () => {
    await signOut();
    router.push('/login');
  };

  const navItems = [
    { id: 'home', label: 'Home', icon: Home, path: '/home' },
    { id: 'categories', label: 'Categories', icon: Grid3X3, path: '/categories' },
    { id: 'orders', label: 'Orders', icon: Package, path: '/orders' },
    { id: 'profile', label: 'Profile', icon: UserCircle, path: '/profile' },
  ];

  return (
    <>
      {/* Desktop + Tablet Navbar */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        {/* Mobile top bar */}
        <div className="md:hidden flex items-center justify-between px-4 py-3">
          <button onClick={() => setIsMenuOpen(true)} className="p-1.5 rounded-lg hover:bg-slate-100">
            <Menu className="w-5 h-5 text-slate-700" />
          </button>
          <h1 className="text-lg font-bold text-blue-600 cursor-pointer" onClick={() => go('/home')}>{title}</h1>
          <div className="flex items-center gap-1">
            <button onClick={() => go('/cart')} className="relative p-1.5 rounded-lg hover:bg-slate-100">
              <ShoppingCart className="w-5 h-5 text-slate-700" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-blue-600 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center font-bold">
                  {cartCount > 9 ? '9+' : cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Desktop navbar */}
        <div className="hidden md:flex items-center justify-between max-w-7xl mx-auto px-6 py-3">
          {/* Logo + Nav Links */}
          <div className="flex items-center gap-8">
            <h1 className="text-2xl font-bold text-blue-600 cursor-pointer" onClick={() => go('/home')}>{title}</h1>
            <nav className="flex items-center gap-1">
              {navItems.map(item => {
                const Icon = item.icon;
                const isActive = pathname.startsWith(item.path);
                return (
                  <button
                    key={item.id}
                    onClick={() => go(item.path)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                      isActive ? 'bg-blue-50 text-blue-600' : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button onClick={() => go('/cart')} className="relative p-2 rounded-lg hover:bg-slate-100 text-slate-600 hover:text-blue-600 transition-colors">
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-blue-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                  {cartCount > 9 ? '9+' : cartCount}
                </span>
              )}
            </button>

            {/* Profile Dropdown */}
            <div className="relative" ref={profileRef}>
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
              >
                {profile?.avatar_url ? (
                  <img src={profile.avatar_url} alt={userName} className="w-8 h-8 rounded-full object-cover" />
                ) : (
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
                    <span className="text-white text-sm font-semibold">{userInitial}</span>
                  </div>
                )}
                <ChevronDown className="w-4 h-4 text-slate-400" />
              </button>

              {isProfileOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-slate-100 py-2 z-50 animate-fade-in">
                  <div className="px-4 py-3 border-b border-slate-100">
                    <div className="font-semibold text-slate-900 text-sm">{userName}</div>
                    <div className="text-xs text-slate-500 truncate">{userEmail}</div>
                  </div>
                  <button onClick={() => go('/profile')} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition-colors">
                    <User className="w-4 h-4" /> My Profile
                  </button>
                  <button onClick={() => go('/orders')} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition-colors">
                    <Package className="w-4 h-4" /> My Orders
                  </button>
                  <button onClick={() => go('/profile')} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition-colors">
                    <Heart className="w-4 h-4" /> Wishlist
                  </button>
                  <div className="border-t border-slate-100 mt-1 pt-1">
                    <button onClick={handleSignOut} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors">
                      <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Slide-out Menu */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setIsMenuOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-72 bg-white shadow-2xl flex flex-col">
            {/* Menu Header */}
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <h2 className="font-bold text-slate-900 text-lg">Menu</h2>
              <button onClick={() => setIsMenuOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100">
                <X className="w-5 h-5 text-slate-600" />
              </button>
            </div>

            {/* User Card */}
            <button onClick={() => go('/profile')} className="flex items-center gap-3 p-5 border-b border-slate-100 hover:bg-slate-50 transition-colors">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-white font-semibold text-lg">{userInitial}</span>
              </div>
              <div className="text-left">
                <div className="font-semibold text-slate-900">{userName}</div>
                <div className="text-sm text-slate-500 truncate max-w-[160px]">{userEmail}</div>
              </div>
            </button>

            {/* Nav Items */}
            <div className="flex-1 py-3">
              {navItems.map(item => {
                const Icon = item.icon;
                const isActive = pathname.startsWith(item.path);
                return (
                  <button
                    key={item.id}
                    onClick={() => go(item.path)}
                    className={`w-full flex items-center gap-4 px-5 py-3.5 text-sm font-medium transition-colors ${
                      isActive ? 'bg-blue-50 text-blue-600 border-r-2 border-blue-600' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {item.label}
                  </button>
                );
              })}
            </div>

            {/* Sign Out */}
            <div className="p-5 border-t border-slate-100">
              <button
                onClick={handleSignOut}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 transition-colors font-medium"
              >
                <LogOut className="w-5 h-5" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 z-40 pb-safe">
        <div className="flex items-center justify-around py-2">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = pathname.startsWith(item.path);
            return (
              <button
                key={item.id}
                onClick={() => go(item.path)}
                className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all ${
                  isActive ? 'text-blue-600' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-2' : 'stroke-[1.5]'}`} />
                <span className={`text-[10px] font-medium ${isActive ? 'text-blue-600' : ''}`}>{item.label}</span>
                {isActive && <div className="w-1 h-1 rounded-full bg-blue-600" />}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
};

export default Navbar;