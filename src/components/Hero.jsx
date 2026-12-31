import React, { Suspense, lazy, useState } from 'react';
import {
  Sparkles,
  Plus,
  Minus,
  Rotate3d,
  Loader2,
  Flame,
  Droplets,
  Zap,
  Heart,
} from 'lucide-react';
import { formatPrice } from '../data/drinks';
import { getLocalizedPackLabel } from '../data/translations';
import Icon3D from './Icon3D';

const DrinkScene3D = lazy(() => import('./DrinkScene3D'));

function ProfileBar({ label, level, color, accentColor }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-400">{label}</span>
        <span className="text-white font-semibold tabular-nums">{level}/5</span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-white/[0.08] overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500 ease-out"
          style={{
            width: `${(level / 5) * 100}%`,
            background: `linear-gradient(90deg, ${color}, ${accentColor})`,
          }}
        />
      </div>
    </div>
  );
}

function SceneFallback({ drink }) {
  return (
    <div className="w-full h-[300px] sm:h-[460px] lg:h-[560px] flex flex-col items-center justify-center gap-3 text-slate-400">
      <Loader2 className="w-8 h-8 animate-spin" style={{ color: drink.color }} />
      <p className="text-xs font-medium">Loading 3D {drink.shortName} can...</p>
    </div>
  );
}

export default function Hero({
  drinks,
  packOptions,
  selectedDrink,
  selectedPack,
  isFavorite,
  lang,
  t,
  onSelectDrink,
  onSelectPack,
  onToggleFavorite,
  onAddToCart,
}) {
  const [quantity, setQuantity] = useState(1);

  const unitPackPrice = Number(
    (selectedDrink.price * selectedPack.multiplier).toFixed(2)
  );
  const regularPackPrice = selectedDrink.price * selectedPack.cans;
  const totalAmount = unitPackPrice * quantity;
  const regularTotal = regularPackPrice * quantity;
  const savingsAmount = Math.max(0, regularTotal - totalAmount);
  const totalCans = selectedPack.cans * quantity;

  return (
    <section
      id="showcase"
      className="relative overflow-hidden pt-4 pb-12 sm:pt-5 sm:pb-16 md:pt-8 md:pb-20"
    >
      {/* Subtle Refined Ambient Glow */}
      <div
        className="pointer-events-none absolute -top-24 right-1/4 w-[320px] h-[320px] sm:w-[540px] sm:h-[540px] rounded-full blur-[80px] sm:blur-[160px] opacity-38 transition-colors duration-700"
        style={{ background: selectedDrink.bgGlow }}
      />
      <div className="pointer-events-none absolute bottom-0 -left-24 sm:-left-32 w-[260px] h-[260px] sm:w-[420px] sm:h-[420px] rounded-full blur-[80px] sm:blur-[160px] bg-[#e5bc7a]/[0.06]" />

      <div className="max-w-7xl mx-auto px-3 sm:px-6 grid lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-center relative z-10">
        {/* Left Copy & Controls */}
        <div className="lg:col-span-6 space-y-4 sm:space-y-6 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 rounded-full bg-[#151c2c] border border-white/10 text-[11px] sm:text-xs font-medium tracking-wide text-slate-200 max-w-full">
              <Sparkles
                className="w-3.5 h-3.5 shrink-0"
                style={{ color: selectedDrink.color }}
              />
              <span className="leading-snug">{t.slogan}</span>
            </div>
          </div>

          <div className="space-y-2.5 sm:space-y-3">
            <h1
              className={`font-bold tracking-tight text-white ${
                lang === 'ta'
                  ? 'text-[1.85rem] sm:text-4xl lg:text-[3.1rem] leading-[1.22]'
                  : 'text-4xl sm:text-5xl lg:text-[3.5rem] leading-[1.06]'
              }`}
            >
              {t.titleLine1}
              <br />
              <span
                className="bg-clip-text text-transparent transition-all duration-500"
                style={{
                  backgroundImage: `linear-gradient(135deg, ${selectedDrink.color}, ${selectedDrink.accentColor})`,
                }}
              >
                {t.titleLine2}
              </span>
            </h1>
            <p className="text-slate-400 text-sm sm:text-lg max-w-xl leading-relaxed">
              {t.subtitle}
            </p>
          </div>

          {/* Flavor Selector */}
          <div className="space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {t.chooseFlavor}
            </p>
            <div className="flex flex-wrap gap-2">
              {drinks.map((drink) => {
                const active = drink.id === selectedDrink.id;
                return (
                  <button
                    key={drink.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onSelectDrink(drink)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold tracking-wide border transition-all cursor-pointer ${
                      active
                        ? 'text-white shadow-md'
                        : 'bg-[#141b29] text-slate-300 border-white/10 hover:bg-[#1a2335] hover:text-white'
                    }`}
                    style={
                      active
                        ? {
                            backgroundColor: `${drink.color}22`,
                            borderColor: `${drink.color}aa`,
                            boxShadow: `0 0 18px ${drink.color}22`,
                          }
                        : undefined
                    }
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: drink.color }}
                    />
                    {drink.shortName}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Reworked Custom Drink Configurator Card */}
          <div
            className="relative overflow-hidden rounded-3xl bg-[#101624]/92 backdrop-blur-xl border p-4 sm:p-6 space-y-4 sm:space-y-5 shadow-[0_20px_50px_rgba(0,0,0,0.45)] transition-colors duration-500"
            style={{ borderColor: `${selectedDrink.color}38` }}
          >
            {/* Dynamic Top Accent Line & Corner Glow */}
            <div
              className="pointer-events-none absolute top-0 left-0 right-0 h-[2px] transition-all duration-500"
              style={{
                background: `linear-gradient(90deg, transparent, ${selectedDrink.color}, ${selectedDrink.accentColor}, transparent)`,
              }}
            />
            <div
              className="pointer-events-none absolute -top-16 -right-16 w-44 h-44 rounded-full blur-[60px] opacity-25 transition-colors duration-500"
              style={{ backgroundColor: selectedDrink.color }}
            />

            {/* Header with Real Thumbnail + Price */}
            <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <div
                  className="w-14 h-14 rounded-2xl overflow-hidden shrink-0 border shadow-lg"
                  style={{ borderColor: `${selectedDrink.color}66` }}
                >
                  <img
                    src={selectedDrink.image}
                    alt={selectedDrink.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <h2 className="text-base sm:text-xl font-bold text-white leading-snug">
                      {selectedDrink.name}
                    </h2>
                    <span
                      className="px-2 sm:px-2.5 py-0.5 text-[11px] sm:text-xs font-semibold rounded-full border uppercase tracking-wide shrink-0 leading-snug"
                      style={{
                        backgroundColor: `${selectedDrink.color}18`,
                        borderColor: `${selectedDrink.color}50`,
                        color: selectedDrink.color,
                      }}
                    >
                      {selectedDrink.tag}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-400 mt-0.5 line-clamp-2 sm:line-clamp-1 leading-snug">
                    {selectedDrink.tagline}
                  </p>
                </div>
              </div>

              <div className="flex sm:block items-center justify-between gap-2 pt-2 sm:pt-0 border-t border-white/10 sm:border-0 text-left sm:text-right shrink-0">
                <div className="flex sm:justify-end items-baseline gap-2">
                  {savingsAmount > 0 && (
                    <span className="text-xs text-slate-400 line-through tabular-nums">
                      {formatPrice(regularTotal)}
                    </span>
                  )}
                  <span className="text-2xl sm:text-3xl font-extrabold text-white font-display tabular-nums">
                    {formatPrice(totalAmount)}
                  </span>
                </div>
                {savingsAmount > 0 ? (
                  <span className="inline-block sm:mt-0.5 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-xs font-semibold text-emerald-300 tabular-nums shrink-0">
                    Save {formatPrice(savingsAmount)} ({selectedPack.discount}%)
                  </span>
                ) : (
                  <p className="text-xs text-slate-400 sm:mt-0.5 shrink-0">
                    {formatPrice(selectedDrink.price)} {t.perCan}
                  </p>
                )}
              </div>
            </div>

            {/* Quick Nutrition Chips */}
            <div className="grid grid-cols-3 gap-1.5 sm:gap-2.5">
              <div className="group flex flex-col sm:flex-row items-center text-center sm:text-left gap-1 sm:gap-2.5 px-1.5 sm:px-3 py-2 rounded-xl bg-white/[0.03] border border-white/10 min-w-0">
                <Icon3D icon={Flame} tone="orange" size="xs" />
                <div className="min-w-0 w-full">
                  <p className="text-[11px] sm:text-xs font-bold text-white leading-tight">
                    {selectedDrink.calories}
                  </p>
                  <p className="text-[11px] sm:text-xs text-slate-400 leading-snug">{t.energy}</p>
                </div>
              </div>
              <div className="group flex flex-col sm:flex-row items-center text-center sm:text-left gap-1 sm:gap-2.5 px-1.5 sm:px-3 py-2 rounded-xl bg-white/[0.03] border border-white/10 min-w-0">
                <Icon3D icon={Droplets} tone="cyan" size="xs" />
                <div className="min-w-0 w-full">
                  <p className="text-[11px] sm:text-xs font-bold text-white leading-tight">
                    {selectedDrink.sugar}
                  </p>
                  <p className="text-[11px] sm:text-xs text-slate-400 leading-snug">{t.sugar}</p>
                </div>
              </div>
              <div className="group flex flex-col sm:flex-row items-center text-center sm:text-left gap-1 sm:gap-2.5 px-1.5 sm:px-3 py-2 rounded-xl bg-white/[0.03] border border-white/10 min-w-0">
                <Icon3D icon={Zap} tone="gold" size="xs" />
                <div className="min-w-0 w-full">
                  <p className="text-[11px] sm:text-xs font-bold text-white leading-tight">
                    {selectedDrink.caffeine}
                  </p>
                  <p className="text-[11px] sm:text-xs text-slate-400 leading-snug">{t.caffeine}</p>
                </div>
              </div>
            </div>

            {/* Taste Profile + Tasting Notes */}
            <div className="grid sm:grid-cols-2 gap-4 pt-1">
              <div className="space-y-2.5">
                <ProfileBar
                  label={t.fizz}
                  level={selectedDrink.fizzLevel}
                  color={selectedDrink.color}
                  accentColor={selectedDrink.accentColor}
                />
                <ProfileBar
                  label={t.sweetness}
                  level={selectedDrink.sweetness}
                  color="#f3c98b"
                  accentColor="#d6a25e"
                />
              </div>

              <div className="flex flex-col justify-between gap-2">
                <span className="text-xs text-slate-400">{t.tastingNotes}</span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedDrink.notes.map((note) => (
                    <span
                      key={note}
                      className="text-xs px-2.5 py-1 rounded-lg bg-[#0b101b] border border-white/10 text-slate-200"
                    >
                      {note}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Interactive Pack Option Cards with Per-Can Price */}
            <div className="space-y-2 pt-3 border-t border-white/10">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold uppercase tracking-wider text-slate-400">
                  {t.selectPack}
                </span>
                <span className="text-slate-400 tabular-nums">
                  {totalCans} {totalCans === 1 ? t.can : t.cans} {t.total}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                {packOptions.map((pack) => {
                  const active = pack.id === selectedPack.id;
                  const packCanPrice =
                    (selectedDrink.price * pack.multiplier) / pack.cans;
                  return (
                    <button
                      key={pack.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onSelectPack(pack)}
                      className={`p-2 sm:p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col gap-0.5 min-w-0 ${
                        active
                          ? 'text-white shadow-md'
                          : 'bg-[#0b101b] border-white/10 text-slate-300 hover:bg-white/[0.06]'
                      }`}
                      style={
                        active
                          ? {
                              backgroundColor: `${selectedDrink.color}18`,
                              borderColor: `${selectedDrink.color}99`,
                            }
                          : undefined
                      }
                    >
                      <div className="flex flex-wrap items-center justify-between gap-x-1 gap-y-0.5">
                        <span className="text-[11px] sm:text-xs font-bold leading-snug">
                          {getLocalizedPackLabel(pack, lang)}
                        </span>
                        {pack.discount > 0 && (
                          <span className="text-[10px] sm:text-xs font-semibold text-emerald-400 shrink-0">
                            -{pack.discount}%
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] sm:text-xs text-slate-400 tabular-nums leading-tight">
                        {formatPrice(packCanPrice)}/can
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity Stepper & Dynamic Flavor-Tinted CTA */}
            <div className="flex flex-wrap sm:flex-nowrap gap-2.5 sm:gap-3">
              <div
                className="flex items-center justify-between gap-2 bg-[#0b101b] px-2 py-1.5 rounded-xl border border-white/10 flex-1 sm:flex-none sm:w-36 shrink-0"
                role="group"
                aria-label="Order quantity"
              >
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/15 flex items-center justify-center text-white transition-colors cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="text-sm font-bold text-white min-w-[1.5rem] text-center tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((q) => Math.min(24, q + 1))}
                  className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/15 flex items-center justify-center text-white transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                aria-pressed={isFavorite}
                aria-label={isFavorite ? t.favorited : t.favorite}
                title={isFavorite ? t.favorited : t.favorite}
                onClick={() => onToggleFavorite(selectedDrink.id)}
                className={`px-3.5 py-3 rounded-xl border transition-all cursor-pointer inline-flex items-center justify-center shrink-0 ${
                  isFavorite
                    ? 'bg-rose-500/15 border-rose-400/50 text-rose-400'
                    : 'bg-[#0b101b] border-white/10 text-slate-300 hover:text-rose-400 hover:border-rose-400/35'
                }`}
              >
                <Heart
                  className={`w-4 h-4 ${isFavorite ? 'fill-rose-400' : ''}`}
                />
              </button>

              <button
                type="button"
                onClick={() => onAddToCart(selectedDrink, selectedPack, quantity)}
                className="w-full sm:w-auto sm:flex-1 inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-3 rounded-xl font-bold text-xs sm:text-sm text-[#0f141f] transition-all cursor-pointer shadow-lg hover:brightness-110 active:scale-[0.98]"
                style={{
                  background: `linear-gradient(135deg, ${selectedDrink.color}, ${selectedDrink.accentColor})`,
                  boxShadow: `0 10px 28px ${selectedDrink.color}30`,
                }}
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span className="leading-snug">
                  {t.add} {quantity > 1 ? `${quantity} × ` : ''}
                  {getLocalizedPackLabel(selectedPack, lang)} • {formatPrice(totalAmount)}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Right 3D Canvas — Borderless & Transparent */}
        <div className="lg:col-span-6 relative bg-transparent overflow-hidden min-w-0">
          <div className="absolute top-2 left-2 sm:top-4 sm:left-4 z-10 inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full bg-[#111724]/70 backdrop-blur-md border border-white/10 text-xs text-slate-300 max-w-[calc(100%-5.5rem)] truncate">
            <Rotate3d className="w-3.5 h-3.5 text-[#f3c98b] shrink-0" />
            <span className="truncate">{t.dragHint}</span>
          </div>
          <div className="absolute top-2 right-2 sm:top-4 sm:right-4 z-10 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full bg-[#111724]/70 backdrop-blur-md border border-white/10 text-xs font-semibold text-white">
            {selectedDrink.volume}
          </div>
          <Suspense fallback={<SceneFallback drink={selectedDrink} />}>
            <DrinkScene3D drink={selectedDrink} />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
