import React, { useEffect } from 'react';
import { Heart, Plus, Trash2, X } from 'lucide-react';
import { formatPrice } from '../data/drinks';

export default function FavoritesDrawer({
  isOpen,
  onClose,
  drinks,
  packOptions,
  onToggleFavorite,
  onPreview3D,
  onAddToCart,
  t,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/65 backdrop-blur-sm"
        onClick={onClose}
      />
      <aside
        aria-label={t.title}
        className="relative w-full max-w-md bg-[#111724] border-l border-white/10 h-full flex flex-col shadow-2xl z-10"
      >
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Heart className="w-5 h-5 text-rose-400 fill-rose-400" />
            <h2 className="text-lg font-bold text-white font-display">
              {t.title} ({drinks.length})
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close favourites drawer"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {drinks.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center mb-4">
                <Heart className="w-7 h-7 text-slate-400" />
              </div>
              <p className="text-slate-300 font-medium">{t.emptyTitle}</p>
              <p className="text-slate-400 text-sm mt-1 max-w-xs">
                {t.emptyDesc}
              </p>
            </div>
          ) : (
            drinks.map((drink) => (
              <div
                key={drink.id}
                className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white/5 border border-white/10"
              >
                <div className="w-16 h-16 rounded-xl shrink-0 overflow-hidden bg-slate-800 border border-white/15">
                  <img
                    src={drink.image}
                    alt={drink.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold text-white truncate">
                    {drink.name}
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {formatPrice(drink.price)} • {drink.volume}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <button
                      type="button"
                      onClick={() => {
                        onPreview3D(drink);
                        onClose();
                      }}
                      className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-slate-200 cursor-pointer"
                    >
                      {t.view3d}
                    </button>
                    <button
                      type="button"
                      onClick={() => onAddToCart(drink, packOptions[0])}
                      className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-[#f6d59e] to-[#d6a25e] text-[#111722] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      {t.add}
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label={t.remove}
                  onClick={() => onToggleFavorite(drink.id)}
                  className="p-2 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </aside>
    </div>
  );
}
