'use client';
import React, { useState } from 'react';
import {
  Trash2,
  Plus,
  Minus,
  ShoppingCart as ShoppingCartIcon,
  MapPin,
  Tag,
  CheckCircle2,
  ArrowLeft,
  ShoppingBag,
  ChevronRight,
  X,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCart } from '../../context/CartContext';

const ShoppingCart: React.FC = () => {
  const {
    cartItems,
    removeFromCart,
    updateQuantity,
    deliveryAddress,
    setDeliveryAddress,
    coupon,
    setCoupon,
    subtotal,
    discount,
    deliveryFee,
    total,
  } = useCart();
  const router = useRouter();

  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [newAddress, setNewAddress] = useState(deliveryAddress);
  const [couponInput, setCouponInput] = useState(coupon);
  const [couponError, setCouponError] = useState('');

  const handleApplyCoupon = () => {
    if (couponInput.trim().toUpperCase() === 'SAVE5') {
      setCoupon('SAVE5');
      setCouponError('');
    } else if (couponInput.trim() === '') {
      setCoupon('');
      setCouponError('');
    } else {
      setCouponError('Invalid coupon code.');
    }
  };

  const handleRemoveCoupon = () => {
    setCoupon('');
    setCouponInput('');
    setCouponError('');
  };

  const handleAddressChange = () => {
    setDeliveryAddress(newAddress);
    setIsEditingAddress(false);
  };

  const handleContinue = () => {
    if (cartItems.length > 0) router.push('/payment');
  };

  /* ─────────────────────── EMPTY STATE ─────────────────────── */
  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center font-sans px-6 text-center">
        <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mb-6">
          <ShoppingCartIcon className="w-12 h-12 text-blue-400" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Your Cart is Empty</h2>
        <p className="text-gray-400 text-sm mb-8 max-w-xs">
          Looks like you haven't added anything yet. Start exploring our collections!
        </p>
        <button
          onClick={() => router.push('/home')}
          className="flex items-center gap-2 px-8 py-3.5 bg-blue-600 text-white rounded-2xl font-bold text-sm hover:bg-blue-700 active:scale-[0.98] transition-all shadow-lg shadow-blue-100"
        >
          <ShoppingBag className="w-4 h-4" />
          Continue Shopping
        </button>
      </div>
    );
  }

  /* ─────────────────────── MAIN CART ─────────────────────── */
  return (
    <div className="bg-gray-50 min-h-screen font-sans pb-10">

      {/* ── Header ── */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="flex items-center gap-3 px-4 py-4 max-w-5xl mx-auto">
          <button
            onClick={() => router.back()}
            className="w-9 h-9 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors"
            aria-label="Go back"
          >
            <ArrowLeft className="w-5 h-5 text-gray-700" />
          </button>
          <h1 className="text-xl font-bold text-gray-900">My Cart</h1>
          <span className="ml-1 w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
            {cartItems.length}
          </span>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 pt-6 lg:flex lg:gap-8">

        {/* ═══════════════════ LEFT: Items + Delivery ═══════════════════ */}
        <div className="lg:flex-1 space-y-4">

          {/* ── Delivery address ── */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-semibold text-gray-700">Deliver to</span>
              </div>
              <button
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors"
                onClick={() => {
                  setNewAddress(deliveryAddress);
                  setIsEditingAddress(!isEditingAddress);
                }}
              >
                {isEditingAddress ? 'Cancel' : 'Change'}
              </button>
            </div>

            {isEditingAddress ? (
              <div className="mt-3 space-y-2">
                <input
                  type="text"
                  value={newAddress}
                  onChange={e => setNewAddress(e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  placeholder="Enter delivery address"
                />
                <button
                  onClick={handleAddressChange}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors"
                >
                  Save Address
                </button>
              </div>
            ) : (
              <p className="text-sm text-gray-600 mt-1 leading-snug">{deliveryAddress}</p>
            )}
          </div>

          {/* ── Cart items ── */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100">
              <h2 className="font-bold text-gray-800">
                {cartItems.length} {cartItems.length === 1 ? 'Item' : 'Items'}
              </h2>
            </div>

            <div className="divide-y divide-gray-100">
              {cartItems.map(item => (
                <div key={item.id} className="p-5 flex gap-4">
                  {/* Product image */}
                  <div className="w-20 h-20 rounded-xl bg-gray-100 overflow-hidden flex-shrink-0 shadow-sm">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-gray-800 text-sm leading-snug truncate pr-1">
                        {item.name}
                      </h3>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="flex-shrink-0 w-7 h-7 rounded-full hover:bg-red-50 flex items-center justify-center transition-colors group"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4 text-gray-300 group-hover:text-red-500 transition-colors" />
                      </button>
                    </div>

                    {/* Variants */}
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      {item.size && (
                        <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                          {item.size}
                        </span>
                      )}
                      {item.color && (
                        <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                          {item.color}
                        </span>
                      )}
                    </div>

                    {/* Price + qty */}
                    <div className="flex items-center justify-between mt-3">
                      <span className="font-bold text-gray-900">${item.price.toFixed(2)}</span>

                      <div className="flex items-center gap-1 bg-gray-100 rounded-full p-0.5">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="w-7 h-7 rounded-full bg-white shadow-sm flex items-center justify-center hover:bg-gray-50 transition-colors"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5 text-gray-600" />
                        </button>
                        <span className="text-sm font-bold text-gray-800 w-6 text-center tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="w-7 h-7 rounded-full bg-white shadow-sm flex items-center justify-center hover:bg-gray-50 transition-colors"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5 text-gray-600" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ═══════════════════ RIGHT: Summary ═══════════════════ */}
        <div className="lg:w-80 mt-4 lg:mt-0">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 sticky top-24 space-y-5">

            {/* ── Coupon ── */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Tag className="w-4 h-4 text-gray-500" />
                <h3 className="text-sm font-bold text-gray-700">Promo Code</h3>
              </div>

              {coupon ? (
                /* Applied state */
                <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <div>
                      <p className="text-xs font-bold text-emerald-700">{coupon}</p>
                      <p className="text-xs text-emerald-600">−${discount.toFixed(2)} saved</p>
                    </div>
                  </div>
                  <button
                    onClick={handleRemoveCoupon}
                    className="w-6 h-6 rounded-full hover:bg-emerald-100 flex items-center justify-center transition-colors"
                    aria-label="Remove coupon"
                  >
                    <X className="w-3.5 h-3.5 text-emerald-600" />
                  </button>
                </div>
              ) : (
                /* Input state */
                <div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Enter code (try SAVE5)"
                      value={couponInput}
                      onChange={e => {
                        setCouponInput(e.target.value.toUpperCase());
                        setCouponError('');
                      }}
                      onKeyDown={e => e.key === 'Enter' && handleApplyCoupon()}
                      className="flex-1 px-3 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    />
                    <button
                      onClick={handleApplyCoupon}
                      className="px-3 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors"
                    >
                      Apply
                    </button>
                  </div>
                  {couponError && (
                    <p className="text-xs text-red-500 mt-1.5 ml-1">{couponError}</p>
                  )}
                </div>
              )}
            </div>

            {/* ── Price breakdown ── */}
            <div className="border-t border-gray-100 pt-5">
              <h3 className="text-sm font-bold text-gray-700 mb-3">
                Price Details ({cartItems.length} {cartItems.length === 1 ? 'item' : 'items'})
              </h3>
              <div className="space-y-2.5">
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Subtotal</span>
                  <span className="text-gray-700">${subtotal.toFixed(2)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Coupon Discount</span>
                    <span className="text-emerald-600 font-medium">−${discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Delivery Fee</span>
                  <span className="text-gray-700">${deliveryFee.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* ── Total ── */}
            <div className="border-t border-dashed border-gray-200 pt-4">
              <div className="flex justify-between items-center">
                <span className="font-bold text-gray-900">Total Amount</span>
                <span className="text-2xl font-extrabold text-gray-900">${total.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <p className="text-xs text-emerald-600 mt-1 text-right">
                  You save ${discount.toFixed(2)} 🎉
                </p>
              )}
            </div>

            {/* ── CTA ── */}
            <button
              onClick={handleContinue}
              disabled={cartItems.length === 0}
              className="w-full flex items-center justify-center gap-2 py-4 bg-blue-600 text-white rounded-2xl font-bold text-base hover:bg-blue-700 active:scale-[0.98] transition-all shadow-lg shadow-blue-100 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
            >
              Proceed to Payment
              <ChevronRight className="w-5 h-5" />
            </button>

            <button
              onClick={() => router.push('/home')}
              className="w-full text-center text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors"
            >
              ← Continue Shopping
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShoppingCart;
