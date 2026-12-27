import React, { useEffect, useRef, useState } from 'react';
import { Heart, Plus, Search, Star } from 'lucide-react';
import { formatPrice } from '../data/drinks';
import {
  getLocalizedCategory,
  getLocalizedPackLabel,
} from '../data/translations';

function MenuCard({
  drink,
  index,
  packOptions,
  isFavorite,
  lang,
  t,
  onPreview3D,
  onToggleFavorite,
  onAddToCart,
}) {
  const [selectedPackId, setSelectedPackId] = useState(packOptions[0].id);
  const [scrollDepth, setScrollDepth] = useState(0);
  const [isCompact, setIsCompact] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const cardRef = useRef(null);

  const activePack =
    packOptions.find((p) => p.id === selectedPackId) ?? packOptions[0];
  const packPrice = drink.price * activePack.multiplier;

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return undefined;
    }

    let rafId = null;
    const updateDepth = () => {
      setIsCompact(window.innerWidth < 640);
      const el = cardRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const center = rect.top + rect.height / 2;
      // Normalized position relative to viewport center (-1.2 to +1.2)
      const normalized = Math.max(-1.2, Math.min(1.2, (vh / 2 - center) / (vh * 0.65)));
      setScrollDepth(normalized);
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        updateDepth();
        rafId = null;
      });
    };

    updateDepth();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handleMouseMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 7, ry: x * 7 });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  // Subtle column offset so adjacent cards feel like staggered 3D layers on scroll
  const depthFactor = isCompact ? 0.45 : index % 3 === 1 ? 1.2 : 0.9;
  const imgTranslateY = scrollDepth * -16 * depthFactor;
  const imgRotateX = (isCompact ? scrollDepth * 2 : scrollDepth * 5.5) + tilt.rx;
  const badgeTranslateY = scrollDepth * -20 * depthFactor;
  const cardRotateX = (isCompact ? scrollDepth * 1 : scrollDepth * 2.5) + tilt.rx * 0.45;
  const cardRotateY = isCompact ? 0 : tilt.ry * 0.6;

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        perspective: '1100px',
      }}
      className="min-w-0"
    >
      <div
        className="group rounded-2xl bg-[#131a27]/90 border border-white/10 hover:border-[#e5bc7a]/40 p-3.5 sm:p-5 flex flex-col justify-between transition-[border-color,box-shadow] duration-300 shadow-[0_14px_36px_rgba(0,0,0,0.35)] h-full"
        style={{
          transformStyle: 'preserve-3d',
          transform: `rotateX(${cardRotateX.toFixed(2)}deg) rotateY(${cardRotateY.toFixed(2)}deg)`,
          willChange: 'transform',
        }}
      >
        <div style={{ transformStyle: 'preserve-3d' }}>
          {/* 3D Scroll-Layered Product Image */}
          <div
            className="aspect-[4/3] rounded-xl mb-5 relative overflow-hidden bg-slate-900 border border-white/10 shadow-lg"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {/* Back Ambient Depth Layer */}
            <div
              className="pointer-events-none absolute -inset-4 opacity-35 blur-2xl"
              style={{
                background: `radial-gradient(circle at 50% 50%, ${drink.color}, transparent 68%)`,
                transform: `translate3d(0, ${(scrollDepth * 18).toFixed(1)}px, -20px)`,
              }}
            />

            {/* Mid 3D Parallax Image Layer */}
            <img
              src={drink.image}
              alt={drink.name}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-110"
              style={{
                transform: `translate3d(0, ${imgTranslateY.toFixed(1)}px, 16px) rotateX(${imgRotateX.toFixed(2)}deg) scale(1.08)`,
                willChange: 'transform',
              }}
            />

            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />

            {/* Front Floating Badge Layer */}
            <button
              type="button"
              aria-pressed={isFavorite}
              aria-label={
                isFavorite
                  ? `Remove ${drink.name} from favourites`
                  : `Add ${drink.name} to favourites`
              }
              onClick={() => onToggleFavorite(drink.id)}
              className="absolute top-3 left-3 p-2 rounded-full bg-slate-950/75 backdrop-blur-md border border-white/15 shadow-lg cursor-pointer transition-transform hover:scale-110"
              style={{
                transform: `translate3d(0, ${badgeTranslateY.toFixed(1)}px, 34px)`,
              }}
            >
              <Heart
                className={`w-3.5 h-3.5 ${
                  isFavorite ? 'text-rose-400 fill-rose-400' : 'text-white'
                }`}
              />
            </button>
            <span
              className="absolute top-3 right-3 px-2.5 py-0.5 text-xs font-semibold rounded-full bg-slate-950/82 backdrop-blur-md text-white border border-white/15 shadow-lg"
              style={{
                transform: `translate3d(0, ${badgeTranslateY.toFixed(1)}px, 34px)`,
              }}
            >
              {drink.tag}
            </span>
            <span
              className="absolute bottom-3 left-3 inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-medium rounded-full bg-[#111724]/85 backdrop-blur-md text-slate-200 border border-white/10 shadow-lg"
              style={{
                transform: `translate3d(0, ${(badgeTranslateY * 0.7).toFixed(1)}px, 30px)`,
              }}
            >
              <Star className="w-3 h-3 text-[#f3c98b] fill-[#f3c98b]" />
              {drink.rating}
            </span>
          </div>

          <h3 className="text-lg font-bold text-white">{drink.name}</h3>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
            {drink.tagline}
          </p>
          <div className="flex flex-wrap gap-1.5 mt-3">
            {drink.notes.map((note) => (
              <span
                key={note}
                className="text-xs px-2 py-0.5 rounded bg-white/5 text-slate-300 border border-white/10"
              >
                {note}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-white/10 space-y-3">
          {/* Per-Card Pack Selector */}
          <div
            className="grid grid-cols-3 gap-1 bg-[#0e1420] p-1 rounded-xl border border-white/10"
            role="group"
            aria-label={`Pack size for ${drink.name}`}
          >
            {packOptions.map((pack) => {
              const active = pack.id === activePack.id;
              return (
                <button
                  key={pack.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedPackId(pack.id)}
                  className={`py-1.5 px-1 sm:px-1.5 rounded-lg text-[11px] sm:text-xs font-semibold leading-snug transition-all cursor-pointer border ${
                    active
                      ? 'bg-[#362c22] text-[#f3d29b] border-[#e5bc7a]/35 shadow-sm'
                      : 'border-transparent text-slate-400 hover:text-white'
                  }`}
                >
                  {getLocalizedPackLabel(pack, lang)}
                </button>
              );
            })}
          </div>

          {/* Price + Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="text-lg font-bold text-white font-display tabular-nums">
                {formatPrice(packPrice)}
              </span>
              <span className="text-xs text-slate-400 ml-1">
                {activePack.discount > 0
                  ? `-${activePack.discount}%`
                  : t.perCan}
              </span>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onPreview3D(drink)}
                className="px-2.5 sm:px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-[11px] sm:text-xs font-medium text-slate-300 transition-colors cursor-pointer whitespace-nowrap"
              >
                {t.view3d}
              </button>
              <button
                type="button"
                onClick={() => onAddToCart(drink, activePack)}
                className="px-3 sm:px-3.5 py-2 rounded-lg bg-gradient-to-r from-[#f6d59e] to-[#d6a25e] hover:from-[#fae0b3] hover:to-[#e0ae6d] text-[#111722] text-[11px] sm:text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-1 whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5 shrink-0" />
                {t.add}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MenuGrid({
  categories,
  drinks,
  packOptions,
  activeCategory,
  searchQuery,
  favorites,
  lang,
  t,
  onSelectCategory,
  onSearchChange,
  onClearFilters,
  onPreview3D,
  onToggleFavorite,
  onAddToCart,
}) {
  return (
    <section id="menu" className="py-12 sm:py-20 bg-[#0d1220] overflow-x-clip">
      <div className="max-w-7xl mx-auto px-3 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 mb-8 sm:mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#f3c98b]">
              {t.eyebrow}
            </p>
            <h2 className="text-2xl sm:text-4xl font-bold text-white mt-1 leading-snug">
              {t.title}
            </h2>
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              aria-label="Search flavors or tasting notes"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#131a27] border border-white/10 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#e5bc7a]/60"
            />
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2 mb-8">
          {categories.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectCategory(category)}
                className={`px-4 py-2 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-[#f6d59e] to-[#d6a25e] text-[#111722] border-[#f3c98b] shadow-lg shadow-[#e5bc7a]/15'
                    : 'bg-[#131a27] text-slate-300 border-white/10 hover:bg-[#1a2335]'
                }`}
              >
                {getLocalizedCategory(category, lang)}
              </button>
            );
          })}
        </div>

        {drinks.length === 0 ? (
          <div className="text-center py-16 rounded-2xl bg-white/[0.02] border border-white/10 px-4">
            <p className="text-slate-300 font-medium">
              {t.noResults} &ldquo;{searchQuery}&rdquo;
            </p>
            <button
              type="button"
              onClick={onClearFilters}
              className="mt-3 text-xs font-semibold text-amber-400 hover:text-amber-300 cursor-pointer"
            >
              {t.clearFilters}
            </button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {drinks.map((drink, index) => (
              <MenuCard
                key={drink.id}
                drink={drink}
                index={index}
                packOptions={packOptions}
                isFavorite={favorites.includes(drink.id)}
                lang={lang}
                t={t}
                onPreview3D={onPreview3D}
                onToggleFavorite={onToggleFavorite}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
