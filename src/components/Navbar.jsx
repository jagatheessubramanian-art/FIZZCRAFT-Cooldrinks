import React, { useEffect, useRef, useState } from 'react';
import {
  ShoppingBag,
  Sparkles,
  Menu,
  X,
  User,
  Heart,
  Sun,
  Moon,
  Languages,
  Rotate3d,
  CupSoda,
  FlaskConical,
  MessageSquareQuote,
  PhoneCall,
  LogIn,
  LogOut,
} from 'lucide-react';
import Icon3D from './Icon3D';

export default function Navbar({
  cartCount,
  favoritesCount,
  theme,
  lang,
  t,
  isAuthenticated,
  onOpenCart,
  onOpenProfile,
  onOpenFavorites,
  onOpenLogin,
  onToggleTheme,
  onToggleLang,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState('#showcase');
  const menuRef = useRef(null);

  const navLinks = [
    { href: '#showcase', label: t.showcase, icon: Rotate3d, tone: 'gold' },
    { href: '#menu', label: t.menu, icon: CupSoda, tone: 'orange' },
    { href: '#craft', label: t.craft, icon: FlaskConical, tone: 'emerald' },
    { href: '#reviews', label: t.reviews, icon: MessageSquareQuote, tone: 'violet' },
    { href: '#contact', label: t.contact, icon: PhoneCall, tone: 'cyan' },
  ];

  useEffect(() => {
    if (!menuOpen) return undefined;
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const hasBadge = cartCount > 0 || favoritesCount > 0;

  return (
    <header className="sticky top-0 z-40">
      {/* Floating Rounded Navbar Container */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 pt-2.5 sm:pt-3 pb-1.5 sm:pb-2">
        <div
          ref={menuRef}
          className="relative rounded-2xl backdrop-blur-xl bg-[#111724]/88 border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.45)] px-3 sm:px-5 h-13 sm:h-14 flex items-center justify-between gap-2"
        >
          {/* Brand Logo */}
          <a href="#top" className="flex items-center gap-2.5 group shrink-0">
            <Icon3D icon={Sparkles} tone="gold" size="sm" />
            <span className="text-sm sm:text-base font-bold tracking-wider text-white font-display">
              FIZZCRAFT
            </span>
          </a>

          {/* Center Navigation Links (Desktop) */}
          <nav
            className={`hidden lg:flex items-center h-full font-medium ${
              lang === 'ta'
                ? 'gap-2.5 xl:gap-5 text-xs xl:text-sm'
                : 'gap-4 xl:gap-6 text-sm'
            }`}
          >
            {navLinks.map((link) => {
              const isActive = activeNav === link.href;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setActiveNav(link.href)}
                  className={`relative h-full flex items-center gap-2 whitespace-nowrap transition-colors ${
                    isActive
                      ? 'text-[#f3c98b]'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Icon3D
                    icon={link.icon}
                    tone={link.tone}
                    size="xs"
                    active={isActive}
                  />
                  <span>{link.label}</span>
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2px] rounded-full bg-gradient-to-r from-[#f3c98b] to-[#c99652]" />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Single Unified Menu Button */}
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Open menu"
            aria-expanded={menuOpen}
            className="relative flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs sm:text-sm font-medium text-white transition-all cursor-pointer shrink-0 whitespace-nowrap"
          >
            {menuOpen ? (
              <X className="w-4 h-4 text-[#f3c98b]" />
            ) : (
              <Menu className="w-4 h-4 text-[#f3c98b]" />
            )}
            <span>{t.menu}</span>
            {hasBadge && !menuOpen && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#f3c98b] ring-2 ring-[#111724]" />
            )}
          </button>

          {/* Unified Dropdown Panel */}
          {menuOpen && (
            <div className="absolute right-0 top-[calc(100%+0.6rem)] w-72 max-w-[calc(100vw-2rem)] rounded-2xl border border-white/10 bg-[#111724]/95 backdrop-blur-xl shadow-2xl p-2.5 space-y-1 z-50">
              {/* Mobile Page Links */}
              <div className="lg:hidden pb-2 mb-1 border-b border-white/10 space-y-0.5">
                {navLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => {
                      setActiveNav(link.href);
                      setMenuOpen(false);
                    }}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                      activeNav === link.href
                        ? 'text-[#f3c98b] bg-white/[0.06]'
                        : 'text-slate-300 hover:text-white hover:bg-white/[0.05]'
                    }`}
                  >
                    <Icon3D
                      icon={link.icon}
                      tone={link.tone}
                      size="xs"
                      active={activeNav === link.href}
                    />
                    <span>{link.label}</span>
                  </a>
                ))}
              </div>

              {/* Bag */}
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenCart();
                }}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium text-slate-100 hover:bg-white/[0.08] transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <Icon3D icon={ShoppingBag} tone="gold" size="xs" />
                  {t.bag}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-white/10 text-xs font-bold text-white">
                  {cartCount}
                </span>
              </button>

              {/* Favourites */}
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenFavorites();
                }}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium text-slate-100 hover:bg-white/[0.08] transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <Icon3D icon={Heart} tone="rose" size="xs" />
                  {t.favorites}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-white/10 text-xs font-bold text-white">
                  {favoritesCount}
                </span>
              </button>

              {/* Profile */}
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenProfile();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-slate-100 hover:bg-white/[0.08] transition-colors cursor-pointer"
              >
                <Icon3D icon={User} tone="cyan" size="xs" />
                {t.profile}
              </button>

              {/* Sign In / Sign Out */}
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenLogin();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-slate-100 hover:bg-white/[0.08] transition-colors cursor-pointer"
              >
                <Icon3D
                  icon={isAuthenticated ? LogOut : LogIn}
                  tone={isAuthenticated ? 'rose' : 'emerald'}
                  size="xs"
                />
                {isAuthenticated
                  ? lang === 'en'
                    ? 'Sign Out'
                    : 'வெளியேறு'
                  : lang === 'en'
                    ? 'Sign In'
                    : 'உள்நுழைக'}
              </button>

              <div className="my-1.5 border-t border-white/10" />

              {/* Language Switcher (English / Tamil) */}
              <button
                type="button"
                onClick={onToggleLang}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium text-slate-100 hover:bg-white/[0.08] transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <Icon3D icon={Languages} tone="violet" size="xs" />
                  {lang === 'en' ? 'Language' : 'மொழி'}
                </span>
                <span className="px-2.5 py-0.5 rounded-lg bg-white/10 text-xs font-bold text-[#f3c98b]">
                  {lang === 'en' ? 'தமிழ்' : 'English'}
                </span>
              </button>

              {/* Theme Toggle (Dark / Light) */}
              <button
                type="button"
                onClick={onToggleTheme}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium text-slate-100 hover:bg-white/[0.08] transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <Icon3D
                    icon={theme === 'dark' ? Sun : Moon}
                    tone={theme === 'dark' ? 'amber' : 'slate'}
                    size="xs"
                  />
                  {theme === 'dark' ? t.lightMode : t.darkMode}
                </span>
                <span className="px-2.5 py-0.5 rounded-lg bg-white/10 text-xs font-semibold text-slate-300 capitalize">
                  {theme}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
