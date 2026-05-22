import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { createSupabaseBrowserClient } from '../../../lib/supabase';
import { Trash2, ShoppingCart, Loader2 } from 'lucide-react';

const WishlistPage: React.FC = () => {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const supabase = createSupabaseBrowserClient();
  const [wishlistItems, setWishlistItems] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchWishlist();
    }
  }, [user]);

  const fetchWishlist = async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from('wishlists')
      .select(`
        id,
        product_id,
        products (
          id,
          name,
          price,
          image_url,
          tag
        )
      `)
      .eq('user_id', user?.id!);

    if (!error && data) {
      setWishlistItems(data);
    }
    setIsLoading(false);
  };

  const removeFromWishlist = async (id: string) => {
    const { error } = await supabase.from('wishlists').delete().eq('id', id);
    if (!error) {
      setWishlistItems(prev => prev.filter(item => item.id !== id));
    }
  };

  const handleMoveToCart = (item: any) => {
    const product = item.products;
    if (!product) return;

    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
      image: product.image_url,
      product_id: product.id
    });
    
    removeFromWishlist(item.id);
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
        <p className="mt-4 text-gray-600">Loading your wishlist...</p>
      </div>
    );
  }

  if (wishlistItems.length > 0) {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900">My Wishlist ({wishlistItems.length})</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlistItems.map((item) => (
            <div key={item.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow group">
              <div className="relative aspect-[4/3] overflow-hidden">
                <img 
                  src={item.products?.image_url || '/khizr.png'} 
                  alt={item.products?.name} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                {item.products?.tag && (
                  <span className="absolute top-2 left-2 bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded-full uppercase">
                    {item.products.tag}
                  </span>
                )}
                <button 
                  onClick={() => removeFromWishlist(item.id)}
                  className="absolute top-2 right-2 p-2 bg-white/90 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-full shadow-sm transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-gray-800 truncate">{item.products?.name || 'Product'}</h3>
                <p className="text-lg font-bold text-blue-600 mt-1">${item.products?.price || '0.00'}</p>
                <button 
                  onClick={() => handleMoveToCart(item)}
                  className="w-full mt-4 flex items-center justify-center gap-2 py-2.5 bg-gray-900 hover:bg-black text-white rounded-lg font-medium transition-colors"
                >
                  <ShoppingCart className="w-4 h-4" />
                  Move to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-4">
      {/* Illustration Container */}
      <div className="relative mb-8">
        {/* Laptop illustration */}
        <div className="relative">
          {/* Main laptop body */}
          <div className="relative w-48 h-32 bg-gray-200 rounded-lg shadow-xl mx-auto">
            {/* Screen */}
            <div className="absolute inset-x-2 inset-y-2 bg-white rounded-md flex items-center justify-center">
              {/* Heart icon */}
              <svg
                className="w-16 h-16 text-gray-400"
                fill="currentColor"
                viewBox="0 0 20 20"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  fillRule="evenodd"
                  d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"
                  clipRule="evenodd"
                ></path>
              </svg>
            </div>
          </div>
          {/* Laptop base */}
          <div className="w-56 h-4 bg-gray-300 rounded-b-lg mx-auto -mt-2"></div>
        </div>

        {/* Floating product icons */}
        {/* Red T-shirt */}
        <div className="absolute -top-10 right-1/4 transform translate-x-1/2 rotate-6">
          <svg
            className="w-10 h-10 text-red-500"
            fill="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M18 4h-2V2H8v2H6c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zM8 4h8v2H8V4zm10 16H6V6h12v14z"></path>
            <path d="M12 11c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"></path>
          </svg>
        </div>
        {/* Blue Square (Book/App icon) */}
        <div className="absolute -top-8 right-1/3 transform translate-x-1/2 -rotate-12">
          <div className="w-8 h-8 bg-blue-500 rounded-md"></div>
        </div>
        {/* Yellow Box (Present/Package) */}
        <div className="absolute -top-4 right-1/2 transform translate-x-1/2 rotate-3">
          <div className="w-10 h-10 bg-yellow-400 rounded-md"></div>
        </div>
        {/* Yellow Car */}
        <div className="absolute bottom-0 right-1/4 transform translate-x-1/2 -rotate-6">
          <svg
            className="w-12 h-12 text-yellow-500"
            fill="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M18.92 2.01C18.72 1.94 18.49 2 18.28 2H5.72c-.21 0-.44.06-.64.19-.2.13-.36.31-.47.53-.1.22-.16.47-.17.72V17h16V3c0-.46-.17-.9-.45-1.25-.28-.35-.67-.58-1.13-.74-.08-.03-.16-.04-.24-.04zm-1.89 1.99c.33.11.66.19.98.24l.02.01h.01c.21.03.38.01.53-.06.15-.07.25-.19.31-.34.06-.15.06-.3.02-.45-.04-.15-.12-.27-.23-.37l-1.32-.93H5.73l-1.32.93c-.11.1-.19.22-.23.37-.04.15-.04.3.02.45.06.15.16.27.31.34.15.07.32.09.53.06h.01l.02-.01c.32-.05.65-.13.98-.24L7 4h10l-1.89-.01zM4 17c0 .55.45 1 1 1h14c.55 0 1-.45 1-1V6H4v11zm11.5-1.5c.83 0 1.5-.67 1.5-1.5s-.67-1.5-1.5-1.5-1.5.67-1.5 1.5.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 13 8.5 13 7 13.67 7 14.5s.67 1.5 1.5 1.5z"></path>
          </svg>
        </div>
        {/* Red Phone */}
        <div className="absolute top-1/4 left-1/4 transform -translate-x-1/2 rotate-12">
          <svg
            className="w-10 h-10 text-red-500"
            fill="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M17 1H7C5.9 1 5 1.9 5 3v18c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V3c0-1.1-.9-2-2-2zm-3 20h-4v-1h4v1zm3-3H7V4h10v14z"></path>
          </svg>
        </div>
        {/* Blue Lamp */}
        <div className="absolute -top-10 left-1/3 transform -translate-x-1/2 -rotate-6">
          <svg
            className="w-10 h-10 text-blue-500"
            fill="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M11 20H6v2h5v-2zm-3-11h2V7H8v2zm-4 4h2v-2H4v2zm12-4h2V7h-2v2zm-2 4h2v-2h-2v2zm2 5h-4v-2h4v2zm2-9H6V4h12v6zm0 0c0 1.66-1.34 3-3 3s-3-1.34-3-3H6v8c0 .55.45 1 1 1h10c.55 0 1-.45 1-1V10z"></path>
          </svg>
        </div>

        {/* Confetti - small triangles */}
        <div className="absolute top-1/3 left-1/2 -ml-20">
          <div className="w-0 h-0 border-l-4 border-r-4 border-b-6 border-l-transparent border-r-transparent border-b-red-400 absolute -top-4 left-0 transform rotate-12"></div>
          <div className="w-0 h-0 border-l-4 border-r-4 border-b-6 border-l-transparent border-r-transparent border-b-yellow-400 absolute -top-2 left-8 transform -rotate-12"></div>
          <div className="w-0 h-0 border-l-4 border-r-4 border-b-6 border-l-transparent border-r-transparent border-b-blue-400 absolute top-0 left-4 transform rotate-45"></div>
        </div>
        <div className="absolute top-1/3 right-1/2 ml-20">
          <div className="w-0 h-0 border-l-4 border-r-4 border-b-6 border-l-transparent border-r-transparent border-b-red-400 absolute -top-4 right-0 transform rotate-12"></div>
          <div className="w-0 h-0 border-l-4 border-r-4 border-b-6 border-l-transparent border-r-transparent border-b-yellow-400 absolute -top-2 right-8 transform -rotate-12"></div>
          <div className="w-0 h-0 border-l-4 border-r-4 border-b-6 border-l-transparent border-r-transparent border-b-blue-400 absolute top-0 right-4 transform rotate-45"></div>
        </div>
      </div>

      {/* Text content */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-semibold text-gray-800">
          Empty Wishlist
        </h2>
        <p className="text-gray-600 text-base">
          You have no items in your wishlist. Start adding!
        </p>
      </div>
    </div>
  );
};

export default WishlistPage;