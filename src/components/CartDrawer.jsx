import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  ShoppingBag,
  Truck,
  Tag,
} from 'lucide-react';
import { formatPrice } from '../data/drinks';
import {
  RAZORPAY_KEY_ID,
  isRazorpayConfigured,
  submitOrder,
} from '../lib/backend';

const FREE_SHIPPING_THRESHOLD = 499;

function getSavedCustomer() {
  try {
    const raw = window.localStorage.getItem('fizzcraft-profile');
    if (!raw) return { name: '', email: '' };
    const parsed = JSON.parse(raw);
    return {
      name: typeof parsed.name === 'string' ? parsed.name : '',
      email: typeof parsed.email === 'string' ? parsed.email : '',
    };
  } catch {
    return { name: '', email: '' };
  }
}

export default function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemove,
  onClear,
}) {
  const [checkedOut, setCheckedOut] = useState(false);
  const [lastOrderRef, setLastOrderRef] = useState('');
  const [paymentMode, setPaymentMode] = useState('');
  const [paymentError, setPaymentError] = useState('');
  const [processing, setProcessing] = useState(false);
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoError, setPromoError] = useState('');
  const checkoutTimerRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    return () => {
      if (checkoutTimerRef.current) clearTimeout(checkoutTimerRef.current);
    };
  }, []);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
  const discount = appliedPromo ? subtotal * 0.1 : 0;
  const remainingForFreeShip = Math.max(0, FREE_SHIPPING_THRESHOLD - (subtotal - discount));
  const shippingProgress = Math.min(100, ((subtotal - discount) / FREE_SHIPPING_THRESHOLD) * 100);
  const shippingCost = items.length === 0 || remainingForFreeShip === 0 ? 0 : 49;
  const total = Math.max(0, subtotal - discount + shippingCost);

  const handleApplyPromo = (e) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (code === 'FIZZ10') {
      setAppliedPromo('FIZZ10');
      setPromoError('');
    } else {
      setPromoError('Try code FIZZ10 for 10% off');
    }
  };

  const finalizeOrder = async (method, paymentId = null) => {
    const customer = getSavedCustomer();
    const orderRef = `FC-${Date.now().toString().slice(-6)}`;
    const order = {
      orderRef,
      customerName: customer.name || 'Guest',
      customerEmail: customer.email || '',
      items: items.map((i) => ({
        id: i.id,
        name: i.name,
        packLabel: i.packLabel,
        qty: i.qty,
        unitPrice: i.unitPrice,
      })),
      subtotal,
      discount,
      shipping: shippingCost,
      total,
      promoCode: appliedPromo,
      paymentMethod: method,
      paymentId,
      createdAt: new Date().toISOString(),
    };

    const result = await submitOrder(order);
    setProcessing(false);
    setLastOrderRef(orderRef);
    setPaymentMode(
      method === 'razorpay'
        ? `Paid via Razorpay${paymentId ? ` (${paymentId})` : ''}`
        : result.mode === 'firebase'
          ? 'Saved to Firebase Firestore (Demo Payment)'
          : result.mode === 'supabase'
            ? 'Saved to backend (Demo Payment)'
            : 'Saved locally (Demo Checkout)'
    );
    setCheckedOut(true);

    if (checkoutTimerRef.current) clearTimeout(checkoutTimerRef.current);
    checkoutTimerRef.current = setTimeout(() => {
      onClear();
      setAppliedPromo(null);
      setPromoInput('');
      setCheckedOut(false);
      setPaymentError('');
      onClose();
      checkoutTimerRef.current = null;
    }, 2800);
  };

  const handleCheckout = () => {
    setPaymentError('');

    // Real Razorpay INR Checkout when VITE_RAZORPAY_KEY_ID is set
    if (isRazorpayConfigured && typeof window.Razorpay === 'function') {
      const customer = getSavedCustomer();
      setProcessing(true);
      const rzp = new window.Razorpay({
        key: RAZORPAY_KEY_ID,
        amount: Math.round(total * 100),
        currency: 'INR',
        name: 'FIZZCRAFT',
        description: `Order (${items.reduce((s, i) => s + i.qty, 0)} items)`,
        prefill: {
          name: customer.name,
          email: customer.email,
        },
        theme: { color: '#d6a25e' },
        handler: (response) => {
          finalizeOrder('razorpay', response.razorpay_payment_id || null);
        },
        modal: {
          ondismiss: () => {
            setProcessing(false);
          },
        },
      });
      rzp.on('payment.failed', () => {
        setProcessing(false);
        setPaymentError('Payment failed or was cancelled. Please try again.');
      });
      rzp.open();
      return;
    }

    // Fallback to clean local/Supabase demo checkout
    setProcessing(true);
    finalizeOrder('demo', null);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/65 backdrop-blur-sm"
        onClick={onClose}
      />
      <aside className="relative w-full max-w-md bg-[#111724] border-l border-white/10 h-full flex flex-col shadow-2xl z-10">
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#f3c98b]" />
            <h2 className="text-lg font-bold text-white font-display">
              Your Chilled Bag
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close bag drawer"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress */}
        {items.length > 0 && !checkedOut && (
          <div className="px-6 py-3.5 bg-slate-950/60 border-b border-white/10">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="flex items-center gap-1.5 text-slate-300 font-medium">
                <Truck className="w-3.5 h-3.5 text-[#f3c98b]" />
                {remainingForFreeShip === 0 ? (
                  <span className="text-emerald-400 font-semibold">
                    Unlocked free chilled shipping!
                  </span>
                ) : (
                  <>
                    Add <span className="text-white font-bold">{formatPrice(remainingForFreeShip)}</span> more for free shipping
                  </>
                )}
              </span>
              <span className="text-slate-400">{Math.round(shippingProgress)}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-500"
                style={{ width: `${shippingProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {checkedOut ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <CheckCircle2 className="w-14 h-14 text-emerald-400 mb-4" />
              <h3 className="text-xl font-bold text-white mb-2 font-display">
                Order Confirmed!
              </h3>
              {lastOrderRef && (
                <p className="text-xs font-bold text-[#f3c98b] mb-2">
                  Order #{lastOrderRef}
                </p>
              )}
              <p className="text-slate-400 text-sm max-w-xs">
                Your cold drinks are being packed with dry ice and will arrive
                crisp and chilled.
              </p>
              {paymentMode && (
                <p className="text-xs text-emerald-400 font-medium mt-3">
                  {paymentMode}
                </p>
              )}
            </div>
          ) : items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center mb-4">
                <ShoppingBag className="w-7 h-7 text-slate-400" />
              </div>
              <p className="text-slate-300 font-medium">Your bag is empty</p>
              <p className="text-slate-400 text-sm mt-1">
                Pick a flavor and pack size from the 3D showcase or menu.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.cartKey}
                className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/10"
              >
                <div className="w-14 h-14 rounded-xl shrink-0 overflow-hidden bg-slate-800 border border-white/15">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-semibold text-white truncate">
                    {item.name}
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {formatPrice(item.unitPrice)} • {item.packLabel} ({item.volume})
                  </p>
                  <div className="flex items-center gap-2 mt-2.5">
                    <button
                      type="button"
                      aria-label={`Decrease quantity of ${item.name}`}
                      onClick={() => onUpdateQty(item.cartKey, item.qty - 1)}
                      className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-sm font-medium text-white w-6 text-center">
                      {item.qty}
                    </span>
                    <button
                      type="button"
                      aria-label={`Increase quantity of ${item.name}`}
                      onClick={() => onUpdateQty(item.cartKey, item.qty + 1)}
                      className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className="text-sm font-bold text-white">
                    {formatPrice(item.unitPrice * item.qty)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemove(item.cartKey)}
                    className="p-1.5 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
                    aria-label={`Remove ${item.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && !checkedOut && (
          <div className="p-6 border-t border-white/10 bg-slate-950/70 space-y-4">
            {/* Promo Code */}
            <form onSubmit={handleApplyPromo} className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  aria-label="Promo code"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Promo code (FIZZ10)"
                  className="w-full pl-8 pr-3 py-2 rounded-lg bg-white/5 border border-white/10 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-400/60"
                />
              </div>
              <button
                type="submit"
                className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer"
              >
                Apply
              </button>
            </form>
            {promoError && <p className="text-xs text-rose-400">{promoError}</p>}
            {appliedPromo && (
              <p className="text-xs text-emerald-400 font-medium">
                Code {appliedPromo} applied — 10% off!
              </p>
            )}

            {/* Summary */}
            <div className="space-y-1.5 text-sm">
              <div className="flex items-center justify-between text-slate-400">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex items-center justify-between text-emerald-400">
                  <span>Discount (10%)</span>
                  <span>-{formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex items-center justify-between text-slate-400">
                <span>Chilled Shipping</span>
                <span>{shippingCost === 0 ? 'Free' : formatPrice(shippingCost)}</span>
              </div>
              <div className="flex items-center justify-between text-base font-bold text-white pt-2 border-t border-white/10">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>

            {paymentError && (
              <p role="alert" className="text-xs font-medium text-rose-400">
                {paymentError}
              </p>
            )}

            <button
              type="button"
              disabled={processing}
              onClick={handleCheckout}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#f6d59e] to-[#d6a25e] hover:from-[#fae0b3] hover:to-[#e0ae6d] disabled:opacity-60 text-[#111722] font-bold text-sm shadow-lg shadow-[#e5bc7a]/15 transition-all cursor-pointer"
            >
              {processing
                ? 'Processing...'
                : isRazorpayConfigured
                  ? `Pay with Razorpay • ${formatPrice(total)}`
                  : `Checkout • ${formatPrice(total)}`}
            </button>
            <p className="text-xs text-slate-400 text-center">
              {isRazorpayConfigured
                ? 'Secured by Razorpay (INR)'
                : 'Demo checkout — orders save to your Profile history'}
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}
