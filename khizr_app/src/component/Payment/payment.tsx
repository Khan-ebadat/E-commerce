'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  ChevronLeft,
  CreditCard,
  Building2,
  Wallet,
  Truck,
  Lock,
  CheckCircle2,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';

type PaymentMethod = 'card' | 'netbanking' | 'wallet' | 'cod' | '';

interface CardData {
  id: string;
  number: string;
  type: string;
  name?: string;
  expiry?: string;
}

const PaymentMethodFlow = () => {
  const router = useRouter();
  const { cartItems, deliveryAddress, total, addOrder } = useCart();

  const [currentScreen, setCurrentScreen] = useState<'main' | 'processing'>('main');
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('');
  const [selectedCard, setSelectedCard] = useState('');
  const [selectedBank, setSelectedBank] = useState('');
  const [showCardForm, setShowCardForm] = useState(false);
  const [cardForm, setCardForm] = useState({ number: '', expiry: '', cvv: '', name: '' });
  const [cards, setCards] = useState<CardData[]>([
    { id: 'card1', number: '•••• •••• •••• 1234', type: 'mastercard', name: 'John Doe', expiry: '08/26' },
  ]);

  const banks = [
    { id: 'hsbc', name: 'HSBC Bank', color: 'from-red-500 to-red-700' },
    { id: 'barclays', name: 'Barclays', color: 'from-blue-700 to-blue-900' },
  ];

  /* ─── Process order once we enter processing screen ─── */
  useEffect(() => {
    if (currentScreen === 'processing') {
      addOrder({ cartItems, deliveryAddress, total });
      const t = setTimeout(() => router.push('/ordersuccess'), 3000);
      return () => clearTimeout(t);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentScreen]);

  /* ─── Card number formatter ─── */
  const formatCardNumber = (raw: string) =>
    raw
      .replace(/\D/g, '')
      .slice(0, 16)
      .replace(/(.{4})/g, '$1 ')
      .trim();

  const formatExpiry = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 4);
    return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
  };

  const handleAddCard = () => {
    if (!cardForm.number || !cardForm.expiry || !cardForm.cvv || !cardForm.name) return;
    const id = `card${cards.length + 1}`;
    const last4 = cardForm.number.replace(/\s/g, '').slice(-4);
    setCards(prev => [
      ...prev,
      { id, number: `•••• •••• •••• ${last4}`, type: 'card', name: cardForm.name, expiry: cardForm.expiry },
    ]);
    setCardForm({ number: '', expiry: '', cvv: '', name: '' });
    setShowCardForm(false);
    setSelectedCard(id);
    setSelectedMethod('card');
  };

  const isReady =
    (selectedMethod === 'card' && selectedCard !== '') ||
    (selectedMethod === 'netbanking' && selectedBank !== '') ||
    selectedMethod === 'wallet' ||
    selectedMethod === 'cod';

  /* ────────────────────────────────────────────────────────── */
  /*  PROCESSING SCREEN                                         */
  /* ────────────────────────────────────────────────────────── */
  if (currentScreen === 'processing') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center font-sans">
        <div className="text-center px-6">
          {/* Spinner */}
          <div className="relative mx-auto mb-8 w-24 h-24">
            <div className="absolute inset-0 rounded-full border-4 border-blue-400/20" />
            <div className="absolute inset-0 rounded-full border-4 border-t-blue-400 animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Lock className="w-8 h-8 text-blue-400" />
            </div>
          </div>

          <h2 className="text-2xl font-bold text-white mb-2">Processing Payment</h2>
          <p className="text-blue-300 text-sm mb-8">Please wait while we securely process your order…</p>

          {/* Progress dots */}
          <div className="flex items-center justify-center gap-2">
            {[0, 1, 2].map(i => (
              <div
                key={i}
                className="w-2 h-2 rounded-full bg-blue-400 animate-bounce"
                style={{ animationDelay: `${i * 0.15}s` }}
              />
            ))}
          </div>

          <div className="mt-10 flex items-center justify-center gap-2 text-slate-400 text-xs">
            <ShieldCheck className="w-4 h-4" />
            <span>256-bit SSL Encrypted</span>
          </div>
        </div>
      </div>
    );
  }

  /* ────────────────────────────────────────────────────────── */
  /*  MAIN PAYMENT SCREEN                                       */
  /* ────────────────────────────────────────────────────────── */
  return (
    <div className="bg-gray-50 min-h-screen font-sans pb-36">
      {/* ── Header ── */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="flex items-center gap-3 px-4 py-4 max-w-lg mx-auto">
          <button
            onClick={() => router.back()}
            className="w-9 h-9 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors"
            aria-label="Go back"
          >
            <ChevronLeft className="w-5 h-5 text-gray-700" />
          </button>
          <h1 className="text-lg font-bold text-gray-900">Payment</h1>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 pt-6 space-y-4">

        {/* ── Section label ── */}
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-1">
          Select Payment Method
        </p>

        {/* ───────── CREDIT / DEBIT CARD ───────── */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <button
            className="w-full flex items-center gap-4 px-5 py-4 text-left"
            onClick={() => {
              setSelectedMethod(prev => (prev === 'card' ? '' : 'card'));
              setSelectedBank('');
            }}
          >
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0">
              <CreditCard className="w-5 h-5 text-blue-600" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-gray-900 text-sm">Credit / Debit Card</p>
              <p className="text-xs text-gray-400 mt-0.5">Visa, Mastercard, Amex</p>
            </div>
            <div
              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                selectedMethod === 'card'
                  ? 'border-blue-600 bg-blue-600'
                  : 'border-gray-300'
              }`}
            >
              {selectedMethod === 'card' && (
                <div className="w-2 h-2 rounded-full bg-white" />
              )}
            </div>
          </button>

          {/* Expanded card section */}
          {selectedMethod === 'card' && (
            <div className="border-t border-gray-100 bg-gray-50/50">
              {/* Saved cards */}
              <div className="px-5 pt-4 space-y-3">
                {cards.map(card => (
                  <button
                    key={card.id}
                    onClick={() => setSelectedCard(card.id)}
                    className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${
                      selectedCard === card.id
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                  >
                    {/* Card art */}
                    <div className="w-12 h-8 rounded-md bg-gradient-to-br from-purple-600 to-indigo-700 flex items-center justify-center shadow-sm flex-shrink-0">
                      <span className="text-white text-[9px] font-bold tracking-wide">
                        {card.type === 'mastercard' ? 'MC' : 'CARD'}
                      </span>
                    </div>
                    <div className="flex-1 text-left">
                      <p className="text-sm font-semibold text-gray-800">{card.number}</p>
                      {card.name && (
                        <p className="text-xs text-gray-400 mt-0.5">
                          {card.name} · {card.expiry}
                        </p>
                      )}
                    </div>
                    {selectedCard === card.id && (
                      <CheckCircle2 className="w-5 h-5 text-blue-600 flex-shrink-0" />
                    )}
                  </button>
                ))}
              </div>

              {/* Add new card */}
              {!showCardForm ? (
                <button
                  onClick={() => setShowCardForm(true)}
                  className="flex items-center gap-2 mx-5 my-4 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Add New Card
                </button>
              ) : (
                <div className="mx-5 my-4 bg-white border border-gray-200 rounded-xl p-4 space-y-4">
                  <h3 className="font-semibold text-gray-800 text-sm">New Card Details</h3>

                  {/* Card number */}
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1.5">Card Number</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="0000 0000 0000 0000"
                      value={cardForm.number}
                      onChange={e => setCardForm(f => ({ ...f, number: formatCardNumber(e.target.value) }))}
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                      maxLength={19}
                    />
                  </div>

                  {/* Expiry + CVV */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1.5">Expiry</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        placeholder="MM/YY"
                        value={cardForm.expiry}
                        onChange={e => setCardForm(f => ({ ...f, expiry: formatExpiry(e.target.value) }))}
                        className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                        maxLength={5}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1.5">CVV</label>
                      <input
                        type="password"
                        inputMode="numeric"
                        placeholder="•••"
                        value={cardForm.cvv}
                        onChange={e =>
                          setCardForm(f => ({ ...f, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) }))
                        }
                        className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                        maxLength={4}
                      />
                    </div>
                  </div>

                  {/* Cardholder name */}
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1.5">Cardholder Name</label>
                    <input
                      type="text"
                      placeholder="Full name on card"
                      value={cardForm.name}
                      onChange={e => setCardForm(f => ({ ...f, name: e.target.value }))}
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    />
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3 pt-1">
                    <button
                      onClick={() => setShowCardForm(false)}
                      className="flex-1 py-2.5 rounded-lg border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleAddCard}
                      disabled={!cardForm.number || !cardForm.expiry || !cardForm.cvv || !cardForm.name}
                      className="flex-1 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                      Add Card
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ───────── NET BANKING ───────── */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <button
            className="w-full flex items-center gap-4 px-5 py-4 text-left"
            onClick={() => {
              setSelectedMethod(prev => (prev === 'netbanking' ? '' : 'netbanking'));
              setSelectedCard('');
            }}
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center flex-shrink-0">
              <Building2 className="w-5 h-5 text-emerald-600" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-gray-900 text-sm">Net Banking</p>
              <p className="text-xs text-gray-400 mt-0.5">All major banks supported</p>
            </div>
            <div
              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                selectedMethod === 'netbanking'
                  ? 'border-emerald-600 bg-emerald-600'
                  : 'border-gray-300'
              }`}
            >
              {selectedMethod === 'netbanking' && <div className="w-2 h-2 rounded-full bg-white" />}
            </div>
          </button>

          {selectedMethod === 'netbanking' && (
            <div className="border-t border-gray-100 px-5 py-4 space-y-2 bg-gray-50/50">
              {banks.map(bank => (
                <button
                  key={bank.id}
                  onClick={() => setSelectedBank(bank.id)}
                  className={`w-full flex items-center gap-4 p-3.5 rounded-xl border-2 transition-all ${
                    selectedBank === bank.id
                      ? 'border-emerald-600 bg-emerald-50'
                      : 'border-gray-200 bg-white hover:border-gray-300'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-lg bg-gradient-to-br ${bank.color} flex items-center justify-center flex-shrink-0`}
                  >
                    <Building2 className="w-4 h-4 text-white" />
                  </div>
                  <span className="flex-1 text-left text-sm font-medium text-gray-800">{bank.name}</span>
                  {selectedBank === bank.id && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ───────── WALLET ───────── */}
        <button
          className={`w-full bg-white rounded-2xl shadow-sm border-2 transition-all overflow-hidden flex items-center gap-4 px-5 py-4 text-left ${
            selectedMethod === 'wallet' ? 'border-orange-500' : 'border-gray-100 hover:border-gray-200'
          }`}
          onClick={() => {
            setSelectedMethod('wallet');
            setSelectedCard('');
            setSelectedBank('');
          }}
        >
          <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center flex-shrink-0">
            <Wallet className="w-5 h-5 text-orange-500" />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-gray-900 text-sm">Digital Wallet</p>
            <p className="text-xs text-gray-400 mt-0.5">Apple Pay, Google Pay</p>
          </div>
          <div
            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
              selectedMethod === 'wallet' ? 'border-orange-500 bg-orange-500' : 'border-gray-300'
            }`}
          >
            {selectedMethod === 'wallet' && <div className="w-2 h-2 rounded-full bg-white" />}
          </div>
        </button>

        {/* ───────── CASH ON DELIVERY ───────── */}
        <button
          className={`w-full bg-white rounded-2xl shadow-sm border-2 transition-all overflow-hidden flex items-center gap-4 px-5 py-4 text-left ${
            selectedMethod === 'cod' ? 'border-rose-500' : 'border-gray-100 hover:border-gray-200'
          }`}
          onClick={() => {
            setSelectedMethod('cod');
            setSelectedCard('');
            setSelectedBank('');
          }}
        >
          <div className="w-10 h-10 rounded-xl bg-rose-50 flex items-center justify-center flex-shrink-0">
            <Truck className="w-5 h-5 text-rose-500" />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-gray-900 text-sm">Cash on Delivery</p>
            <p className="text-xs text-gray-400 mt-0.5">Pay when your order arrives</p>
          </div>
          <div
            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
              selectedMethod === 'cod' ? 'border-rose-500 bg-rose-500' : 'border-gray-300'
            }`}
          >
            {selectedMethod === 'cod' && <div className="w-2 h-2 rounded-full bg-white" />}
          </div>
        </button>

        {/* ── Security note ── */}
        <div className="flex items-center justify-center gap-1.5 text-gray-400 text-xs pt-2">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>All transactions are secured with 256-bit encryption</span>
        </div>
      </div>

      {/* ────────────────────────────────────────────────────── */}
      {/*  STICKY BOTTOM BAR                                     */}
      {/* ────────────────────────────────────────────────────── */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur border-t border-gray-100 shadow-2xl">
        <div className="max-w-lg mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-xs text-gray-400">Total Amount</p>
              <p className="text-2xl font-bold text-gray-900">${total.toFixed(2)}</p>
            </div>
            {selectedMethod && (
              <div className="text-right">
                <p className="text-xs text-gray-400">Paying via</p>
                <p className="text-sm font-semibold text-gray-700 capitalize">
                  {selectedMethod === 'cod' ? 'Cash on Delivery' : selectedMethod}
                </p>
              </div>
            )}
          </div>

          <button
            disabled={!isReady}
            onClick={() => setCurrentScreen('processing')}
            className={`w-full py-4 rounded-2xl font-bold text-base tracking-wide transition-all duration-200 ${
              isReady
                ? 'bg-blue-600 text-white hover:bg-blue-700 active:scale-[0.98] shadow-lg shadow-blue-200'
                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
            }`}
          >
            {!isReady
              ? 'Select a Payment Method'
              : selectedMethod === 'cod'
              ? 'Place Order'
              : 'Pay Now'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentMethodFlow;
