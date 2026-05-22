'use client';
import React, { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '../../context/CartContext';
import {
  CheckCircle2,
  Package,
  MapPin,
  Calendar,
  RefreshCw,
  ShoppingBag,
  ChevronRight,
} from 'lucide-react';

/* ── generate a deterministic-looking order ID per session ── */
const generateOrderId = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let id = '';
  for (let i = 0; i < 6; i++) id += chars[Math.floor(Math.random() * chars.length)];
  return `#ORD-${id}`;
};

/* ── estimated delivery = today + 5 days ── */
const getEstimatedDelivery = () => {
  const date = new Date();
  date.setDate(date.getDate() + 5);
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
};

const OrderSuccess = () => {
  const router = useRouter();
  const { cartItems, deliveryAddress, total, discount, subtotal, deliveryFee } = useCart();

  /* stable values for this render */
  const orderId = useMemo(() => generateOrderId(), []);
  const estimatedDelivery = useMemo(() => getEstimatedDelivery(), []);

  return (
    <div className="bg-gray-50 min-h-screen font-sans">

      {/* ─── Hero / confirmation banner ─── */}
      <div className="bg-gradient-to-br from-emerald-500 to-teal-600 pt-16 pb-24 px-6 text-center relative overflow-hidden">
        {/* decorative circles */}
        <div className="absolute -top-8 -left-8 w-40 h-40 bg-white/10 rounded-full" />
        <div className="absolute -bottom-12 -right-10 w-56 h-56 bg-white/10 rounded-full" />

        {/* Animated checkmark */}
        <div className="relative inline-flex items-center justify-center mb-5">
          <div className="w-24 h-24 rounded-full bg-white/20 flex items-center justify-center animate-pulse">
            <div className="w-20 h-20 rounded-full bg-white flex items-center justify-center shadow-xl">
              <CheckCircle2 className="w-12 h-12 text-emerald-500" strokeWidth={2} />
            </div>
          </div>
        </div>

        <h1 className="text-3xl font-extrabold text-white mb-2 tracking-tight">Order Placed!</h1>
        <p className="text-emerald-100 text-sm leading-relaxed max-w-xs mx-auto">
          Your order has been confirmed and is on its way.
        </p>

        {/* Order ID badge */}
        <div className="inline-flex items-center gap-2 mt-5 bg-white/20 backdrop-blur-sm border border-white/30 rounded-full px-4 py-2">
          <Package className="w-4 h-4 text-white" />
          <span className="text-white font-bold text-sm tracking-widest">{orderId}</span>
        </div>
      </div>

      {/* ─── Content card pulled up over the hero ─── */}
      <div className="max-w-lg mx-auto px-4 -mt-12 pb-10 space-y-4">

        {/* ── Delivery info ── */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Delivery Details</h2>

          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                <MapPin className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-gray-400 font-medium">Deliver to</p>
                <p className="text-sm font-semibold text-gray-800 mt-0.5">{deliveryAddress || 'Not set'}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-purple-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Calendar className="w-4 h-4 text-purple-600" />
              </div>
              <div>
                <p className="text-xs text-gray-400 font-medium">Estimated Delivery</p>
                <p className="text-sm font-semibold text-gray-800 mt-0.5">{estimatedDelivery}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                <RefreshCw className="w-4 h-4 text-amber-500" />
              </div>
              <div>
                <p className="text-xs text-gray-400 font-medium">Returns</p>
                <p className="text-sm font-semibold text-gray-800 mt-0.5">30-Day Free Returns</p>
              </div>
            </div>
          </div>
        </div>

        {/* ── Order items ── */}
        {cartItems.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">
              Items ({cartItems.length})
            </h2>
            <div className="space-y-4">
              {cartItems.map(item => (
                <div key={item.id} className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-xl bg-gray-100 overflow-hidden flex-shrink-0">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-800 text-sm truncate">{item.name}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {item.size ? `Size: ${item.size}` : ''}{item.size && item.color ? ' · ' : ''}{item.color ? `Color: ${item.color}` : ''}{' '}Qty: {item.quantity}
                    </p>
                  </div>
                  <p className="text-sm font-bold text-gray-800 flex-shrink-0">
                    ${(item.price * item.quantity).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Price summary ── */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Order Summary</h2>
          <div className="space-y-2.5">
            <div className="flex justify-between text-sm text-gray-600">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Discount</span>
                <span className="text-emerald-600 font-medium">−${discount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-sm text-gray-600">
              <span>Delivery Fee</span>
              <span>${deliveryFee.toFixed(2)}</span>
            </div>
            <div className="border-t border-dashed border-gray-200 pt-3 mt-1 flex justify-between items-center">
              <span className="font-bold text-gray-900">Total Paid</span>
              <span className="text-xl font-extrabold text-gray-900">${total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* ── CTA buttons ── */}
        <div className="space-y-3 pt-2">
          <button
            onClick={() => router.push('/orders')}
            className="w-full flex items-center justify-center gap-2 py-4 bg-blue-600 text-white rounded-2xl font-bold text-base hover:bg-blue-700 active:scale-[0.98] transition-all shadow-lg shadow-blue-100"
          >
            <Package className="w-5 h-5" />
            Track My Order
            <ChevronRight className="w-4 h-4 ml-1" />
          </button>

          <button
            onClick={() => router.push('/home')}
            className="w-full flex items-center justify-center gap-2 py-4 bg-white text-gray-700 rounded-2xl font-bold text-base border-2 border-gray-200 hover:bg-gray-50 active:scale-[0.98] transition-all"
          >
            <ShoppingBag className="w-5 h-5" />
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccess;