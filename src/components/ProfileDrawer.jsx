import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Heart,
  Mail,
  Package,
  ShoppingBag,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import Icon3D from './Icon3D';
import { formatPrice } from '../data/drinks';
import { loadLocalOrders, saveUserProfile } from '../lib/backend';

const PROFILE_STORAGE_KEY = 'fizzcraft-profile';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function loadProfile() {
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) {
      return {
        name: 'Guest Explorer',
        email: 'guest@fizzcraft.example',
        favoriteFlavorId: 'yuzu-fizz',
      };
    }
    const parsed = JSON.parse(raw);
    return {
      name:
        typeof parsed.name === 'string' && parsed.name.trim()
          ? parsed.name
          : 'Guest Explorer',
      email:
        typeof parsed.email === 'string' && parsed.email.trim()
          ? parsed.email
          : 'guest@fizzcraft.example',
      favoriteFlavorId:
        typeof parsed.favoriteFlavorId === 'string'
          ? parsed.favoriteFlavorId
          : 'yuzu-fizz',
    };
  } catch {
    return {
      name: 'Guest Explorer',
      email: 'guest@fizzcraft.example',
      favoriteFlavorId: 'yuzu-fizz',
    };
  }
}

export default function ProfileDrawer({
  isOpen,
  onClose,
  drinks,
  cartCount,
  favoritesCount = 0,
  onOpenCart,
  onOpenFavorites,
  onSelectDrink,
  onSaveSuccess,
}) {
  const [profile, setProfile] = useState(loadProfile);
  const [orders] = useState(loadLocalOrders);
  const [error, setError] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);
  const saveTimerRef = useRef(null);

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
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, []);

  if (!isOpen) return null;

  const favoriteDrink =
    drinks.find((d) => d.id === profile.favoriteFlavorId) ?? drinks[0];

  const handleSave = (e) => {
    e.preventDefault();
    const trimmedName = profile.name.trim();
    const trimmedEmail = profile.email.trim();

    if (!trimmedName) {
      setError('Please enter a display name.');
      return;
    }
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    const cleaned = {
      name: trimmedName,
      email: trimmedEmail,
      favoriteFlavorId: profile.favoriteFlavorId,
    };

    try {
      window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(cleaned));
    } catch {
      // Ignore storage errors
    }

    saveUserProfile(cleaned);

    setProfile(cleaned);
    setError('');
    setSavedNotice(true);
    if (onSaveSuccess) onSaveSuccess(cleaned);
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      setSavedNotice(false);
      saveTimerRef.current = null;
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/65 backdrop-blur-sm"
        onClick={onClose}
      />
      <aside
        aria-label="User Profile"
        className="relative w-full max-w-md bg-[#111724] border-l border-white/10 h-full flex flex-col shadow-2xl z-10"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <Icon3D icon={User} tone="cyan" size="sm" />
            <h2 className="text-lg font-bold text-white font-display">
              Your Profile
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close profile drawer"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 pb-8 space-y-5">
          {/* Avatar Banner */}
          <div className="p-4 rounded-2xl bg-[#161e2e] border border-white/10 flex items-center gap-4">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-extrabold text-[#0f141f] shrink-0 shadow-lg"
              style={{
                background: `linear-gradient(135deg, ${favoriteDrink.color}, ${favoriteDrink.accentColor})`,
              }}
            >
              {(profile.name.trim()[0] || 'G').toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-base font-bold text-white truncate">
                {profile.name.trim() || 'Guest Explorer'}
              </p>
              <p className="text-xs text-slate-400 truncate flex items-center gap-1 mt-0.5">
                <Mail className="w-3 h-3 shrink-0" />
                {profile.email.trim() || 'guest@fizzcraft.example'}
              </p>
              <span className="inline-flex items-center gap-1 mt-2 px-2.5 py-0.5 rounded-full bg-[#e5bc7a]/15 border border-[#e5bc7a]/30 text-xs font-semibold text-[#f3c98b]">
                <Sparkles className="w-3 h-3" />
                Member Profile
              </span>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenCart();
              }}
              className="group p-3 rounded-2xl bg-[#131a27] border border-white/10 hover:border-[#e5bc7a]/35 text-left transition-colors cursor-pointer"
            >
              <Icon3D icon={ShoppingBag} tone="gold" size="xs" className="mb-2" />
              <p className="text-lg font-bold text-white font-display leading-none">
                {cartCount}
              </p>
              <p className="text-xs text-slate-400 mt-1 truncate">Bag</p>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                if (onOpenFavorites) onOpenFavorites();
              }}
              className="group p-3 rounded-2xl bg-[#131a27] border border-white/10 hover:border-[#e5bc7a]/35 text-left transition-colors cursor-pointer"
            >
              <Icon3D icon={Heart} tone="rose" size="xs" className="mb-2" />
              <p className="text-lg font-bold text-white font-display leading-none">
                {favoritesCount}
              </p>
              <p className="text-xs text-slate-400 mt-1 truncate">Saved</p>
            </button>

            <button
              type="button"
              onClick={() => {
                onSelectDrink(favoriteDrink);
                onClose();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="group p-3 rounded-2xl bg-[#131a27] border border-white/10 hover:border-[#e5bc7a]/35 text-left transition-colors cursor-pointer min-w-0"
            >
              <span
                className="block w-6 h-6 rounded-lg mb-2 shadow-inner border border-white/25"
                style={{
                  background: `linear-gradient(135deg, ${favoriteDrink.color}, ${favoriteDrink.accentColor})`,
                }}
              />
              <p className="text-xs font-bold text-white truncate leading-tight">
                {favoriteDrink.shortName}
              </p>
              <p className="text-xs text-slate-400 mt-1 truncate">Favorite</p>
            </button>
          </div>

          {/* Editable Details Form */}
          <form onSubmit={handleSave} noValidate className="space-y-3.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Profile Details
            </h3>

            <div className="space-y-1">
              <label
                htmlFor="profile-name"
                className="block text-xs font-medium text-slate-300"
              >
                Display Name
              </label>
              <input
                id="profile-name"
                type="text"
                value={profile.name}
                onChange={(e) => {
                  setProfile((prev) => ({ ...prev, name: e.target.value }));
                  if (error) setError('');
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0e1420] border border-white/10 text-sm text-white focus:outline-none focus:border-[#e5bc7a]/60"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="profile-email"
                className="block text-xs font-medium text-slate-300"
              >
                Email
              </label>
              <input
                id="profile-email"
                type="email"
                value={profile.email}
                onChange={(e) => {
                  setProfile((prev) => ({ ...prev, email: e.target.value }));
                  if (error) setError('');
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0e1420] border border-white/10 text-sm text-white focus:outline-none focus:border-[#e5bc7a]/60"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="profile-flavor"
                className="block text-xs font-medium text-slate-300"
              >
                Favorite Flavor
              </label>
              <select
                id="profile-flavor"
                value={profile.favoriteFlavorId}
                onChange={(e) =>
                  setProfile((prev) => ({
                    ...prev,
                    favoriteFlavorId: e.target.value,
                  }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0e1420] border border-white/10 text-sm text-white focus:outline-none focus:border-[#e5bc7a]/60"
              >
                {drinks.map((d) => (
                  <option
                    key={d.id}
                    value={d.id}
                    className="bg-[#0e1420] text-white"
                  >
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            {error && (
              <p role="alert" className="text-xs font-medium text-rose-400">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#f6d59e] to-[#d6a25e] hover:from-[#fae0b3] hover:to-[#e0ae6d] text-[#111722] font-bold text-sm transition-all cursor-pointer inline-flex items-center justify-center gap-2 shadow-lg shadow-[#e5bc7a]/15"
            >
              {savedNotice ? (
                <>
                  <Check className="w-4 h-4" />
                  Profile Saved!
                </>
              ) : (
                'Save Profile'
              )}
            </button>

            <p className="text-xs text-slate-400 text-center pt-1">
              Stored locally in your browser&apos;s localStorage.
            </p>
          </form>

          {/* Recent Order History */}
          <div className="pt-4 border-t border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5 text-[#f3c98b]" />
                Order History
              </h3>
              <span className="text-xs text-slate-400">{orders.length}</span>
            </div>

            {orders.length === 0 ? (
              <p className="text-xs text-slate-400 p-3.5 rounded-xl bg-white/[0.03] border border-white/10">
                No orders yet. Checkout from your Bag to see orders here.
              </p>
            ) : (
              <div className="space-y-2.5">
                {orders.slice(0, 5).map((order) => (
                  <div
                    key={order.orderRef}
                    className="p-3.5 rounded-xl bg-[#131a27] border border-white/10 space-y-1"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-white">
                        #{order.orderRef}
                      </span>
                      <span className="font-bold text-[#f3c98b]">
                        {formatPrice(order.total)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 truncate">
                      {order.items
                        .map((i) => `${i.qty}× ${i.name} (${i.packLabel})`)
                        .join(', ')}
                    </p>
                    <p className="text-xs text-emerald-400 font-medium capitalize">
                      {order.paymentMethod === 'razorpay'
                        ? 'Paid via Razorpay'
                        : 'Confirmed'}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
