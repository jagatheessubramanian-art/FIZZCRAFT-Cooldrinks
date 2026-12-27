import {
  addDoc,
  collection,
  doc,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from './firebase';

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || '').replace(/\/$/, '');
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
export const RAZORPAY_KEY_ID = import.meta.env.VITE_RAZORPAY_KEY_ID || '';

export { isFirebaseConfigured };
export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
export const isBackendConfigured = isFirebaseConfigured || isSupabaseConfigured;
export const isRazorpayConfigured = Boolean(RAZORPAY_KEY_ID);

const ORDERS_STORAGE_KEY = 'fizzcraft-orders';

function getHeaders() {
  return {
    'Content-Type': 'application/json',
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    Prefer: 'return=minimal',
  };
}

export function loadLocalOrders() {
  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalOrder(order) {
  const existing = loadLocalOrders();
  const updated = [order, ...existing].slice(0, 20);
  try {
    window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage errors
  }
  return updated;
}

export async function submitOrder(order) {
  saveLocalOrder(order);

  // 1. Prefer Firebase Firestore when configured and user is signed in
  if (isFirebaseConfigured && db && auth?.currentUser) {
    try {
      await addDoc(collection(db, 'orders'), {
        userId: auth.currentUser.uid,
        orderRef: order.orderRef,
        customerName: order.customerName,
        customerEmail: order.customerEmail,
        items: order.items,
        subtotal: Math.round(order.subtotal),
        discount: Math.round(order.discount),
        shipping: Math.round(order.shipping),
        total: Math.round(order.total),
        promoCode: order.promoCode || null,
        paymentMethod: order.paymentMethod,
        paymentId: order.paymentId || null,
        createdAt: serverTimestamp(),
      });
      return { ok: true, mode: 'firebase' };
    } catch {
      return { ok: true, mode: 'local-fallback' };
    }
  }

  // 2. Optional Supabase fallback
  if (isSupabaseConfigured) {
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/orders`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          order_ref: order.orderRef,
          customer_name: order.customerName,
          customer_email: order.customerEmail,
          items: order.items,
          subtotal: Math.round(order.subtotal),
          discount: Math.round(order.discount),
          shipping: Math.round(order.shipping),
          total: Math.round(order.total),
          promo_code: order.promoCode || null,
          payment_method: order.paymentMethod,
          payment_id: order.paymentId || null,
        }),
      });
      if (!res.ok) throw new Error('Supabase order insert failed');
      return { ok: true, mode: 'supabase' };
    } catch {
      return { ok: true, mode: 'local-fallback' };
    }
  }

  return { ok: true, mode: 'local' };
}

export async function saveUserProfile(profile) {
  if (!isFirebaseConfigured || !db || !auth?.currentUser) {
    return { ok: true, mode: 'local' };
  }

  try {
    await setDoc(
      doc(db, 'users', auth.currentUser.uid),
      {
        name: profile.name,
        email: profile.email,
        favoriteFlavorId: profile.favoriteFlavorId || 'yuzu-fizz',
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    return { ok: true, mode: 'firebase' };
  } catch {
    return { ok: false, mode: 'error' };
  }
}

export async function submitContactMessage({ name, email, message }) {
  if (isFirebaseConfigured && db) {
    try {
      await addDoc(collection(db, 'contact_messages'), {
        name,
        email,
        message,
        createdAt: serverTimestamp(),
      });
      return { ok: true, mode: 'firebase' };
    } catch {
      return { ok: false, mode: 'error' };
    }
  }

  if (!isSupabaseConfigured) {
    return { ok: true, mode: 'local' };
  }

  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/contact_messages`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ name, email, message }),
    });
    if (!res.ok) throw new Error('Supabase contact insert failed');
    return { ok: true, mode: 'supabase' };
  } catch {
    return { ok: false, mode: 'error' };
  }
}

export async function submitNewsletterEmail(email) {
  if (isFirebaseConfigured && db) {
    try {
      await addDoc(collection(db, 'newsletter_subscribers'), {
        email,
        createdAt: serverTimestamp(),
      });
      return { ok: true, mode: 'firebase' };
    } catch {
      return { ok: false, mode: 'error' };
    }
  }

  if (!isSupabaseConfigured) {
    return { ok: true, mode: 'local' };
  }

  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/newsletter_subscribers`, {
      method: 'POST',
      headers: {
        ...getHeaders(),
        Prefer: 'resolution=ignore-duplicates,return=minimal',
      },
      body: JSON.stringify({ email }),
    });
    if (!res.ok) throw new Error('Supabase newsletter insert failed');
    return { ok: true, mode: 'supabase' };
  } catch {
    return { ok: false, mode: 'error' };
  }
}
