import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { signOut } from 'firebase/auth';
import { auth, isFirebaseConfigured } from './lib/firebase';
import { Check, Sparkles } from 'lucide-react';
import {
  DRINKS,
  CATEGORIES,
  PACK_OPTIONS,
  TESTIMONIALS,
} from './data/drinks';
import {
  TRANSLATIONS,
  getLocalizedDrink,
  getLocalizedPackLabel,
} from './data/translations';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import MenuGrid from './components/MenuGrid';
import CraftFeatures from './components/CraftFeatures';
import Reviews from './components/Reviews';
import Newsletter from './components/Newsletter';
import Contact from './components/Contact';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import ProfileDrawer from './components/ProfileDrawer';
import FavoritesDrawer from './components/FavoritesDrawer';
import Loader from './components/Loader';
import LoginPage from './components/LoginPage';

const CART_STORAGE_KEY = 'fizzcraft-cart';
const FAVORITES_STORAGE_KEY = 'fizzcraft-favorites';
const THEME_STORAGE_KEY = 'fizzcraft-theme';
const LANG_STORAGE_KEY = 'fizzcraft-lang';

const MARQUEE_ITEMS = [
  'Cold-Pressed Real Fruit',
  'Micro-Carbonated Fizz',
  'Zero Artificial Sweeteners',
  'Shipped Ice-Cold',
  '100% Recyclable Aluminum',
  'Small-Batch Botanicals',
];

function loadArrayFromStorage(key) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadStringFromStorage(key, fallback) {
  try {
    const val = window.localStorage.getItem(key);
    return val || fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [selectedDrink, setSelectedDrink] = useState(DRINKS[0]);
  const [selectedPack, setSelectedPack] = useState(PACK_OPTIONS[1]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState(() =>
    loadArrayFromStorage(CART_STORAGE_KEY).filter(
      (item) =>
        item &&
        typeof item.cartKey === 'string' &&
        Number.isFinite(item.unitPrice) &&
        Number.isFinite(item.qty) &&
        item.qty > 0
    )
  );
  const [favorites, setFavorites] = useState(() =>
    loadArrayFromStorage(FAVORITES_STORAGE_KEY)
  );
  const [theme, setTheme] = useState(() =>
    loadStringFromStorage(THEME_STORAGE_KEY, 'dark') === 'light' ? 'light' : 'dark'
  );
  const [lang, setLang] = useState(() =>
    loadStringFromStorage(LANG_STORAGE_KEY, 'en') === 'ta' ? 'ta' : 'en'
  );
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isFavoritesOpen, setIsFavoritesOpen] = useState(false);
  // Always require login on every page load / refresh
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showLoader, setShowLoader] = useState(true);
  const [toast, setToast] = useState(null);
  const toastTimeoutRef = useRef(null);

  const handleLoaderComplete = useCallback(() => {
    setShowLoader(false);
  }, []);

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('lang', lang);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors
    }
  }, [lang]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        FAVORITES_STORAGE_KEY,
        JSON.stringify(favorites)
      );
    } catch {
      // Ignore storage errors
    }
  }, [favorites]);

  useEffect(() => {
    return () => {
      if (toastTimeoutRef.current) {
        clearTimeout(toastTimeoutRef.current);
      }
    };
  }, []);

  const filteredDrinks = useMemo(() => {
    return DRINKS.filter((drink) => {
      const matchesCategory =
        activeCategory === 'All' || drink.category === activeCategory;
      const q = searchQuery.trim().toLowerCase();
      const localized = getLocalizedDrink(drink, lang);
      const matchesQuery =
        !q ||
        drink.name.toLowerCase().includes(q) ||
        localized.name.toLowerCase().includes(q) ||
        drink.tagline.toLowerCase().includes(q) ||
        localized.tagline.toLowerCase().includes(q) ||
        drink.notes.some((n) => n.toLowerCase().includes(q)) ||
        localized.notes.some((n) => n.toLowerCase().includes(q));
      return matchesCategory && matchesQuery;
    }).map((drink) => getLocalizedDrink(drink, lang));
  }, [activeCategory, searchQuery, lang]);

  const localizedSelectedDrink = useMemo(
    () => getLocalizedDrink(selectedDrink, lang),
    [selectedDrink, lang]
  );

  const favoriteDrinks = useMemo(
    () =>
      DRINKS.filter((d) => favorites.includes(d.id)).map((d) =>
        getLocalizedDrink(d, lang)
      ),
    [favorites, lang]
  );

  const showToast = (message, tone = 'success') => {
    if (toastTimeoutRef.current) {
      clearTimeout(toastTimeoutRef.current);
    }
    setToast({ message, tone });
    toastTimeoutRef.current = setTimeout(() => {
      setToast(null);
      toastTimeoutRef.current = null;
    }, 2400);
  };

  const toggleFavorite = (drinkId) => {
    const drink = DRINKS.find((d) => d.id === drinkId);
    setFavorites((prev) => {
      const exists = prev.includes(drinkId);
      if (exists) {
        if (drink)
          showToast(
            `Removed ${getLocalizedDrink(drink, lang).name} from favourites`,
            'removed'
          );
        return prev.filter((id) => id !== drinkId);
      }
      if (drink)
        showToast(
          `Saved ${getLocalizedDrink(drink, lang).name} to favourites`,
          'favorite'
        );
      return [...prev, drinkId];
    });
  };

  const addToCart = (drink, pack = PACK_OPTIONS[0], quantity = 1) => {
    const qtyToAdd = Math.max(1, quantity);
    const cartKey = `${drink.id}-${pack.id}`;
    const unitPrice = Number((drink.price * pack.multiplier).toFixed(2));
    setCart((prev) => {
      const existing = prev.find((item) => item.cartKey === cartKey);
      if (existing) {
        return prev.map((item) =>
          item.cartKey === cartKey
            ? { ...item, qty: item.qty + qtyToAdd }
            : item
        );
      }
      return [
        ...prev,
        {
          cartKey,
          id: drink.id,
          name: drink.name,
          volume: drink.volume,
          color: drink.color,
          accentColor: drink.accentColor,
          image: drink.image,
          packLabel: pack.label,
          unitPrice,
          qty: qtyToAdd,
        },
      ];
    });
    showToast(
      `Added ${qtyToAdd > 1 ? `${qtyToAdd} × ` : ''}${getLocalizedDrink(drink, lang).name} (${getLocalizedPackLabel(pack, lang)})`
    );
  };

  const updateQty = (cartKey, qty) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((item) => item.cartKey !== cartKey));
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.cartKey === cartKey ? { ...item, qty } : item))
    );
  };

  const removeFromCart = (cartKey) => {
    setCart((prev) => prev.filter((item) => item.cartKey !== cartKey));
  };

  const handlePreview3D = (drink) => {
    setSelectedDrink(drink);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setActiveCategory('All');
  };

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  const handleAuthSuccess = ({ name, email }) => {
    setIsAuthenticated(true);
    try {
      const raw = window.localStorage.getItem('fizzcraft-profile');
      const existing = raw ? JSON.parse(raw) : {};
      window.localStorage.setItem(
        'fizzcraft-profile',
        JSON.stringify({
          favoriteFlavorId: existing.favoriteFlavorId || 'yuzu-fizz',
          name,
          email,
        })
      );
    } catch {
      // Ignore storage errors
    }
    showToast(`Welcome back, ${name}!`);
  };

  const handleLogout = () => {
    if (isFirebaseConfigured && auth) {
      signOut(auth).catch(() => {
        // Ignore sign-out errors
      });
    }
    setIsAuthenticated(false);
  };

  // Block access to the entire website until the user signs in
  if (showLoader) {
    return (
      <div
        id="top"
        className="min-h-screen bg-[#0b0f19] text-slate-100 overflow-x-clip"
      >
        <Loader onComplete={handleLoaderComplete} />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div
        id="top"
        className="min-h-screen bg-[#0b0f19] text-slate-100 overflow-x-clip"
      >
        <LoginPage
          isOpen
          mandatory
          onClose={() => {}}
          onAuthSuccess={handleAuthSuccess}
        />
      </div>
    );
  }

  return (
    <div
      id="top"
      className="min-h-screen bg-[#0b0f19] text-slate-100 selection:bg-[#f3c98b] selection:text-[#0f141f] overflow-x-clip transition-colors duration-300"
    >
      <Navbar
        cartCount={cartCount}
        favoritesCount={favorites.length}
        theme={theme}
        lang={lang}
        t={t.nav}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenProfile={() => setIsProfileOpen(true)}
        onOpenFavorites={() => setIsFavoritesOpen(true)}
        onOpenLogin={handleLogout}
        isAuthenticated={isAuthenticated}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        onToggleLang={() => setLang((prev) => (prev === 'en' ? 'ta' : 'en'))}
      />

      <Hero
        drinks={DRINKS}
        packOptions={PACK_OPTIONS}
        selectedDrink={localizedSelectedDrink}
        selectedPack={selectedPack}
        isFavorite={favorites.includes(selectedDrink.id)}
        lang={lang}
        t={t.hero}
        onSelectDrink={setSelectedDrink}
        onSelectPack={setSelectedPack}
        onToggleFavorite={toggleFavorite}
        onAddToCart={addToCart}
      />

      {/* Scrolling Marquee Banner (Right to Left) */}
      <div
        aria-hidden="true"
        className="border-y py-3.5 overflow-hidden select-none transition-colors duration-500"
        style={{
          background:
            theme === 'light'
              ? `linear-gradient(90deg, ${selectedDrink.color}22 0%, #f1ece2 30%, #f1ece2 70%, ${selectedDrink.accentColor}22 100%)`
              : `linear-gradient(90deg, ${selectedDrink.color}18 0%, #1a2130 30%, #1a2130 70%, ${selectedDrink.accentColor}18 100%)`,
          borderColor: `${selectedDrink.color}40`,
        }}
      >
        <div className="animate-marquee motion-reduce:animate-none flex items-center gap-10">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((text, idx) => (
            <span
              key={`${text}-${idx}`}
              className="flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-slate-200 whitespace-nowrap"
            >
              <Sparkles
                className="w-3.5 h-3.5"
                style={{ color: selectedDrink.color }}
              />
              {text}
            </span>
          ))}
        </div>
      </div>

      <MenuGrid
        categories={CATEGORIES}
        drinks={filteredDrinks}
        packOptions={PACK_OPTIONS}
        activeCategory={activeCategory}
        searchQuery={searchQuery}
        favorites={favorites}
        lang={lang}
        t={t.menu}
        onSelectCategory={setActiveCategory}
        onSearchChange={setSearchQuery}
        onClearFilters={handleClearFilters}
        onPreview3D={handlePreview3D}
        onToggleFavorite={toggleFavorite}
        onAddToCart={addToCart}
      />

      <CraftFeatures t={t.craft} />

      <Reviews testimonials={TESTIMONIALS} t={t.reviews} />

      <Newsletter t={t.newsletter} />

      <Contact t={t.contact} />

      <Footer t={t.footer} />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-50 animate-toast-in max-w-[calc(100vw-2rem)]"
        >
          <div
            className="toast-pill flex items-center gap-2.5 px-5 py-3 rounded-full shadow-2xl backdrop-blur-xl text-sm font-semibold border"
            style={
              toast.tone === 'removed'
                ? {
                    backgroundColor: theme === 'light' ? '#be123c' : 'rgba(56, 16, 28, 0.96)',
                    borderColor: theme === 'light' ? '#9f1239' : 'rgba(251, 113, 133, 0.5)',
                    color: '#fff1f2',
                    boxShadow:
                      theme === 'light'
                        ? '0 12px 30px rgba(190, 18, 60, 0.32)'
                        : '0 12px 36px rgba(244, 63, 94, 0.25)',
                  }
                : toast.tone === 'favorite'
                  ? {
                      backgroundColor: theme === 'light' ? '#b45309' : 'rgba(46, 33, 12, 0.96)',
                      borderColor: theme === 'light' ? '#92400e' : 'rgba(243, 201, 139, 0.55)',
                      color: '#fffbeb',
                      boxShadow:
                        theme === 'light'
                          ? '0 12px 30px rgba(180, 83, 9, 0.32)'
                          : '0 12px 36px rgba(243, 201, 139, 0.22)',
                    }
                  : {
                      backgroundColor: theme === 'light' ? '#047857' : 'rgba(10, 42, 34, 0.96)',
                      borderColor: theme === 'light' ? '#065f46' : 'rgba(52, 211, 153, 0.5)',
                      color: '#ecfdf5',
                      boxShadow:
                        theme === 'light'
                          ? '0 12px 30px rgba(4, 120, 87, 0.32)'
                          : '0 12px 36px rgba(16, 185, 129, 0.25)',
                    }
            }
          >
            <Check className="w-4 h-4 shrink-0" />
            <span className="truncate">{toast.message}</span>
          </div>
        </div>
      )}

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        onUpdateQty={updateQty}
        onRemove={removeFromCart}
        onClear={() => setCart([])}
      />

      <FavoritesDrawer
        isOpen={isFavoritesOpen}
        onClose={() => setIsFavoritesOpen(false)}
        drinks={favoriteDrinks}
        packOptions={PACK_OPTIONS}
        lang={lang}
        t={t.favorites}
        onToggleFavorite={toggleFavorite}
        onPreview3D={handlePreview3D}
        onAddToCart={addToCart}
      />

      {isProfileOpen && (
        <ProfileDrawer
          isOpen={isProfileOpen}
          onClose={() => setIsProfileOpen(false)}
          drinks={DRINKS}
          cartCount={cartCount}
          favoritesCount={favorites.length}
          onOpenCart={() => setIsCartOpen(true)}
          onOpenFavorites={() => setIsFavoritesOpen(true)}
          onSelectDrink={setSelectedDrink}
          onSaveSuccess={(saved) => showToast(`Profile saved for ${saved.name}`)}
        />
      )}
    </div>
  );
}
