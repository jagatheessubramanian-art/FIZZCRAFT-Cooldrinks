import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth';
import { auth, googleProvider, isFirebaseConfigured } from '../lib/firebase';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Sparkles,
  User,
  UserPlus,
} from 'lucide-react';
import './LoginPage.css';

function getFirebaseAuthMessage(err) {
  const code = err?.code || '';
  if (code === 'auth/email-already-in-use') {
    return 'An account with this email already exists. Try signing in.';
  }
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return 'Invalid email or password.';
  }
  if (code === 'auth/weak-password') {
    return 'Password must be at least 6 characters.';
  }
  if (code === 'auth/operation-not-allowed') {
    return 'This sign-in method is not enabled in Firebase Authentication yet.';
  }
  if (code === 'auth/popup-closed-by-user') {
    return '';
  }
  return err?.message || 'Authentication failed. Please try again.';
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
const GOOGLE_ACCOUNTS_KEY = 'fizzcraft-google-accounts-v3';

const DEFAULT_DEMO_ACCOUNTS = [
  {
    name: 'Jagathees Subramanian',
    email: 'jagatheessubramanian@gmail.com',
    color: '#8b5cf6',
  },
  {
    name: 'Panda',
    email: 'sanzzpanda@gmail.com',
    color: '#ec4899',
  },
];

function loadSavedAccounts() {
  try {
    const raw = window.localStorage.getItem(GOOGLE_ACCOUNTS_KEY);
    if (!raw) return DEFAULT_DEMO_ACCOUNTS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : DEFAULT_DEMO_ACCOUNTS;
  } catch {
    return DEFAULT_DEMO_ACCOUNTS;
  }
}

function GoogleIcon({ className = 'w-5 h-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.44a5.51 5.51 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.57-5.15 3.57-8.83z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.28a12 12 0 0 0 0 10.8l4-3.1z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.6l4 3.1C6.23 6.86 8.88 4.75 12 4.75z"
      />
    </svg>
  );
}

export default function LoginPage({
  isOpen,
  onClose,
  onAuthSuccess,
  mandatory = false,
}) {
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [view, setView] = useState('login'); // 'login' | 'google-chooser'
  const [showAddAccount, setShowAddAccount] = useState(false);
  const [savedAccounts, setSavedAccounts] = useState(loadSavedAccounts);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newError, setNewError] = useState('');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [success, setSuccess] = useState(false);
  const [googleSuccess, setGoogleSuccess] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const authTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (authTimerRef.current) clearTimeout(authTimerRef.current);
    };
  }, []);

  const bubbles = useMemo(() => {
    return Array.from({ length: 14 }, (_, i) => ({
      id: i,
      left: `${6 + ((i * 7.3) % 88)}%`,
      size: 6 + (i % 4) * 4,
      dur: `${6 + (i % 5) * 1.4}s`,
      delay: `${-(i * 0.9)}s`,
      sway: `${i % 2 === 0 ? 18 : -18}px`,
    }));
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key !== 'Escape') return;
      if (view === 'google-chooser') {
        setView('login');
      } else if (!mandatory) {
        onClose();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, mandatory, view, onClose]);

  if (!isOpen) return null;

  const completeAuth = (displayName, userEmail, { isGoogle = false } = {}) => {
    setError('');
    setInfo('');
    if (authTimerRef.current) clearTimeout(authTimerRef.current);

    if (isGoogle) {
      setGoogleSuccess(true);
      authTimerRef.current = setTimeout(() => {
        setGoogleSuccess(false);
        setView('login');
        if (onAuthSuccess) {
          onAuthSuccess({ name: displayName, email: userEmail, rememberMe });
        }
        onClose();
        authTimerRef.current = null;
      }, 1850);
      return;
    }

    setSuccess(true);
    setView('login');
    if (onAuthSuccess) {
      onAuthSuccess({ name: displayName, email: userEmail, rememberMe });
    }
    authTimerRef.current = setTimeout(() => {
      setSuccess(false);
      onClose();
      authTimerRef.current = null;
    }, 950);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    const trimmedName = name.trim();

    if (mode === 'signup' && !trimmedName) {
      setError('Please enter your name.');
      return;
    }
    if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    const derivedName =
      mode === 'signup'
        ? trimmedName
        : trimmedEmail.split('@')[0].replace(/[._-]/g, ' ');
    const prettyName = derivedName
      .split(' ')
      .filter(Boolean)
      .map((w) => w[0].toUpperCase() + w.slice(1))
      .join(' ');

    if (isFirebaseConfigured && auth) {
      setError('');
      setInfo('');
      setAuthLoading(true);
      try {
        if (mode === 'signup') {
          const cred = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
          await updateProfile(cred.user, { displayName: prettyName || 'Fizz Lover' });
          setAuthLoading(false);
          completeAuth(prettyName || 'Fizz Lover', cred.user.email || trimmedEmail);
        } else {
          const cred = await signInWithEmailAndPassword(auth, trimmedEmail, password);
          setAuthLoading(false);
          completeAuth(
            cred.user.displayName || prettyName || 'Fizz Lover',
            cred.user.email || trimmedEmail
          );
        }
      } catch (err) {
        setAuthLoading(false);
        const msg = getFirebaseAuthMessage(err);
        if (msg) setError(msg);
      }
      return;
    }

    completeAuth(prettyName || 'Fizz Lover', trimmedEmail);
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setInfo('');

    // Prefer Firebase Google Auth when configured
    if (isFirebaseConfigured && auth && googleProvider) {
      setGoogleLoading(true);
      try {
        const result = await signInWithPopup(auth, googleProvider);
        setGoogleLoading(false);
        completeAuth(result.user.displayName || 'Google User', result.user.email || '', { isGoogle: true });
      } catch (err) {
        setGoogleLoading(false);
        const msg = getFirebaseAuthMessage(err);
        if (msg) setError(msg);
      }
      return;
    }

    // Use real Google OAuth 2.0 when VITE_GOOGLE_CLIENT_ID is configured
    if (GOOGLE_CLIENT_ID && window.google?.accounts?.oauth2) {
      setGoogleLoading(true);
      const tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: GOOGLE_CLIENT_ID,
        scope: 'openid email profile',
        prompt: 'select_account',
        callback: async (tokenResponse) => {
          if (tokenResponse?.error) {
            setGoogleLoading(false);
            if (tokenResponse.error !== 'popup_closed_by_user') {
              setError('Google sign-in was cancelled or failed.');
            }
            return;
          }
          try {
            const res = await fetch(
              'https://www.googleapis.com/oauth2/v3/userinfo',
              {
                headers: {
                  Authorization: `Bearer ${tokenResponse.access_token}`,
                },
              }
            );
            if (!res.ok) throw new Error('Failed to load Google profile');
            const profile = await res.json();
            setGoogleLoading(false);
            completeAuth(profile.name || 'Google User', profile.email || '', { isGoogle: true });
          } catch {
            setGoogleLoading(false);
            setError('Could not fetch your Google profile. Please try again.');
          }
        },
        error_callback: () => {
          setGoogleLoading(false);
        },
      });
      tokenClient.requestAccessToken();
      return;
    }

    // Open the frosted "Choose an account" screen matching the reference design
    setShowAddAccount(false);
    setNewError('');
    setView('google-chooser');
  };

  const handleAddAccountSubmit = (e) => {
    e.preventDefault();
    const trimmedEmail = newEmail.trim().toLowerCase();
    if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
      setNewError('Please enter a valid email address.');
      return;
    }
    const derivedName =
      newName.trim() ||
      trimmedEmail
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .split(' ')
        .filter(Boolean)
        .map((w) => w[0].toUpperCase() + w.slice(1))
        .join(' ');

    const colors = ['#f97316', '#ec4899', '#10b981', '#3b82f6', '#8b5cf6'];
    const account = {
      name: derivedName || 'Guest User',
      email: trimmedEmail,
      color: colors[savedAccounts.length % colors.length],
    };
    const updated = [
      account,
      ...savedAccounts.filter((a) => a.email !== trimmedEmail),
    ].slice(0, 4);
    setSavedAccounts(updated);
    try {
      window.localStorage.setItem(GOOGLE_ACCOUNTS_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage errors
    }
    setNewName('');
    setNewEmail('');
    setNewError('');
    setShowAddAccount(false);
    completeAuth(account.name, account.email, { isGoogle: true });
  };

  const handleAppleDemo = () => {
    completeAuth('Apple User', 'member@apple.example');
  };

  return (
    <>
    <div
      className="fc-login-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={
        view === 'google-chooser'
          ? 'Choose an account'
          : mode === 'signin'
            ? 'Sign In to FIZZCRAFT'
            : 'Create FIZZCRAFT Account'
      }
      style={
        view === 'google-chooser'
          ? { justifyContent: 'center', paddingLeft: '1.25rem' }
          : undefined
      }
    >
      {/* Animated Beverage Fridge Background */}
      <div
        className="fc-login-bg"
        style={{ backgroundImage: 'url(/images/fridge-login-bg.jpg)' }}
      />
      <div className="fc-login-mist" />
      <div className="fc-login-vignette" />

      {/* Rising Ambient Bubbles */}
      {bubbles.map((b) => (
        <span
          key={b.id}
          className="fc-login-bubble"
          style={{
            left: b.left,
            width: `${b.size}px`,
            height: `${b.size}px`,
            '--b-dur': b.dur,
            '--b-delay': b.delay,
            '--b-sway': b.sway,
          }}
        />
      ))}

      {/* Back to Store Button (hidden when login is mandatory) */}
      {!mandatory && view === 'login' && (
        <button
          type="button"
          onClick={onClose}
          className="fixed top-5 right-5 z-20 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/75 hover:bg-white/95 text-slate-900 text-xs font-bold backdrop-blur-md border border-white/80 shadow-lg transition-all cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Store
        </button>
      )}

      {view === 'google-chooser' ? (
        /* Frosted Orange-Bordered "Choose an account" Card */
        <div className="fc-account-chooser-card">
          <div className="relative z-10 flex flex-col items-center text-center">
            <button
              type="button"
              onClick={() => setView('login')}
              aria-label="Back to sign in"
              className="self-start mb-1 inline-flex items-center gap-1 text-xs font-semibold text-white/90 hover:text-white cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back
            </button>

            {/* Google + FIZZCRAFT Badge */}
            <div className="relative w-16 h-16 rounded-full bg-white shadow-xl flex items-center justify-center mb-4">
              <GoogleIcon className="w-9 h-9" />
              <span className="absolute -bottom-1 -right-2 px-1.5 py-0.5 rounded-md bg-slate-900 text-[#f6d59e] text-xs font-extrabold tracking-tight border border-white/70 shadow leading-none">
                FIZZ
              </span>
            </div>

            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white drop-shadow">
              Choose an account
            </h2>
            <p className="text-sm text-white/90 mt-1 mb-5">
              to continue to <span className="font-bold">FIZZCRAFT</span>
            </p>

            {/* Account List */}
            <div className="w-full space-y-2.5 text-left">
              {savedAccounts.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => completeAuth(acc.name, acc.email, { isGoogle: true })}
                  className="fc-account-row w-full flex items-center gap-3.5 px-3.5 py-3 rounded-2xl cursor-pointer"
                >
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-white text-sm shrink-0 border-2 border-white/80 shadow"
                    style={{ backgroundColor: acc.color || '#f97316' }}
                  >
                    {(acc.name[0] || 'U').toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-white truncate">
                      {acc.name}
                    </p>
                    <p className="text-xs text-white/90 truncate">
                      {acc.email}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-white/90 shrink-0" />
                </button>
              ))}

              {/* Use another account toggle */}
              {!showAddAccount ? (
                <button
                  type="button"
                  onClick={() => {
                    setShowAddAccount(true);
                    setNewError('');
                  }}
                  className="w-full flex items-center gap-3.5 px-3.5 py-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/25 transition-colors cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-full bg-white/90 text-slate-900 flex items-center justify-center shrink-0">
                    <UserPlus className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-semibold text-white">
                    Use another account
                  </span>
                </button>
              ) : (
                <form
                  onSubmit={handleAddAccountSubmit}
                  noValidate
                  className="p-3.5 rounded-2xl bg-black/30 border border-white/30 space-y-2.5"
                >
                  <input
                    type="text"
                    aria-label="Full name"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-3 py-2 rounded-xl bg-white/90 text-slate-900 text-xs font-medium placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-orange-400"
                  />
                  <input
                    type="email"
                    aria-label="Email address"
                    value={newEmail}
                    onChange={(e) => {
                      setNewEmail(e.target.value);
                      if (newError) setNewError('');
                    }}
                    placeholder="you@gmail.com"
                    className="w-full px-3 py-2 rounded-xl bg-white/90 text-slate-900 text-xs font-medium placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-orange-400"
                  />
                  {newError && (
                    <p role="alert" className="text-xs font-semibold text-rose-200">
                      {newError}
                    </p>
                  )}
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddAccount(false)}
                      className="flex-1 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold text-white cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2 rounded-xl fc-login-submit text-xs font-bold text-white cursor-pointer"
                    >
                      Continue
                    </button>
                  </div>
                </form>
              )}
            </div>

            <p className="text-xs text-white/85 leading-relaxed mt-5">
              Demo account chooser — stored locally in your browser.
            </p>
            <div className="flex items-center gap-3 text-xs text-white/75 mt-2">
              <span>English (US)</span>
              <span>•</span>
              <span>Help</span>
              <span>•</span>
              <span>Privacy</span>
              <span>•</span>
              <span>Terms</span>
            </div>
          </div>
        </div>
      ) : (
        /* Frosted Glassmorphic Sign In / Sign Up Card */
        <div className="fc-login-card">
          <div className="relative z-10">
            {/* Brand Header */}
            <div className="flex flex-col items-center text-center mb-5">
              <div className="flex items-center gap-2 mb-2.5">
                <div className="w-8 h-8 rounded-full bg-slate-900 text-[#f6d59e] flex items-center justify-center shadow-md">
                  <Sparkles className="w-4 h-4" />
                </div>
                <span className="font-display font-extrabold text-lg tracking-wider text-slate-900">
                  FIZZCRAFT
                </span>
              </div>

              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                {mode === 'signin' ? 'WELCOME BACK' : 'CREATE ACCOUNT'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-700 mt-1">
                {mode === 'signin'
                  ? 'Sign in to access your cold drinks stash'
                  : 'Join for chilled packs & favourite flavors'}
              </p>
            </div>

            {success ? (
              <div className="py-10 text-center space-y-3" role="status" aria-live="polite">
                <div className="w-14 h-14 mx-auto rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg">
                  <Check className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 font-display">
                  {mode === 'signin' ? 'Signed In!' : 'Account Ready!'}
                </h3>
                <p className="text-xs text-slate-700">
                  Opening your chilled store...
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
                {mode === 'signup' && (
                  <div className="space-y-1">
                    <label
                      htmlFor="login-name"
                      className="block text-xs font-bold text-slate-800"
                    >
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="login-name"
                        type="text"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (error) setError('');
                        }}
                        placeholder="Your name"
                        className="fc-login-input w-full pl-10 pr-4 py-2.5 rounded-xl text-sm"
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-1">
                  <label
                    htmlFor="login-email"
                    className="block text-xs font-bold text-slate-800"
                  >
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="login-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError('');
                      }}
                      placeholder="hello@fizzcraft.com"
                      className="fc-login-input w-full pl-10 pr-4 py-2.5 rounded-xl text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-bold text-slate-800"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (error) setError('');
                      }}
                      placeholder="••••••••••••"
                      className="fc-login-input w-full pl-10 pr-10 py-2.5 rounded-xl text-sm"
                    />
                    <button
                      type="button"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword((s) => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-900 cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {mode === 'signin' && (
                  <div className="flex items-center justify-between text-xs pt-0.5">
                    <label className="inline-flex items-center gap-2 text-slate-800 font-medium cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="rounded border-slate-400 accent-orange-500 w-3.5 h-3.5"
                      />
                      Remember me
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setInfo('Demo mode: enter any valid email and 6+ char password.')
                      }
                      className="font-semibold text-slate-800 hover:text-orange-700 cursor-pointer"
                    >
                      Forgot Password?
                    </button>
                  </div>
                )}

                {error && (
                  <p
                    role="alert"
                    className="text-xs font-semibold text-rose-700 bg-rose-100/80 border border-rose-300 rounded-lg px-3 py-2"
                  >
                    {error}
                  </p>
                )}

                {info && (
                  <p className="text-xs font-medium text-slate-800 bg-white/75 border border-slate-300 rounded-lg px-3 py-2">
                    {info}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={authLoading}
                  className="fc-login-submit w-full py-3 rounded-full text-sm font-bold text-white cursor-pointer disabled:opacity-60"
                >
                  {authLoading
                    ? 'Please wait...'
                    : mode === 'signin'
                      ? 'Sign In'
                      : 'Sign Up'}
                </button>

                <p className="text-center text-xs text-slate-800 pt-0.5">
                  {mode === 'signin'
                    ? "Don't have an account? "
                    : 'Already have an account? '}
                  <button
                    type="button"
                    onClick={() => {
                      setMode((m) => (m === 'signin' ? 'signup' : 'signin'));
                      setError('');
                      setInfo('');
                    }}
                    className="font-bold text-slate-950 hover:text-orange-700 underline underline-offset-2 cursor-pointer"
                  >
                    {mode === 'signin' ? 'Sign Up' : 'Sign In'}
                  </button>
                </p>

                {/* Divider */}
                <div className="flex items-center gap-3 pt-0.5">
                  <div className="h-px flex-1 bg-slate-900/15" />
                  <span className="text-xs text-slate-700 font-medium">
                    or sign in with
                  </span>
                  <div className="h-px flex-1 bg-slate-900/15" />
                </div>

                {/* Social Buttons */}
                <div className="flex items-center justify-center gap-3 pt-0.5">
                  <button
                    type="button"
                    disabled={googleLoading}
                    aria-label="Sign in with Google"
                    onClick={handleGoogleSignIn}
                    className="w-11 h-11 rounded-full bg-white/90 hover:bg-white disabled:opacity-60 shadow-md border border-slate-200 flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
                  >
                    <GoogleIcon />
                  </button>
                  <button
                    type="button"
                    aria-label="Sign in with Apple (demo)"
                    onClick={handleAppleDemo}
                    className="w-11 h-11 rounded-full bg-white/90 hover:bg-white shadow-md border border-slate-200 flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
                  >
                    <svg
                      className="w-5 h-5 text-slate-950"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.53 4.08zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
                    </svg>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
      {/* Google Sign-In Success Animation Overlay rendered as a top-level sibling so fixed positioning never clips */}
      {googleSuccess && (
        <div
          className="fc-google-success-overlay"
          role="status"
          aria-live="polite"
          aria-label="Sign in Successful"
        >
          <div className="fc-google-success-content">
            <div className="fc-google-success-badge">
              <span className="fc-google-success-ripple" aria-hidden="true" />
              <span className="fc-google-success-glow" aria-hidden="true" />
              <svg
                className="fc-google-success-check"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M6.5 12.5L10.2 16.2L17.8 8.4"
                  pathLength="100"
                  stroke="#ecfdf5"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div className="fc-google-success-pill">
              Sign in Successful
            </div>
          </div>
        </div>
      )}
    </>
  );
}
