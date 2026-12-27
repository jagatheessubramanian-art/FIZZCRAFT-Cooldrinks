import React, { useState } from 'react';
import {
  Check,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import Icon3D from './Icon3D';
import {
  isBackendConfigured,
  submitContactMessage,
} from '../lib/backend';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_DISPLAY = '+91 8124538070';
const PHONE_TEL = 'tel:+918124538070';
const WHATSAPP_URL =
  'https://wa.me/918124538070?text=Hi%20FIZZCRAFT!%20I%20would%20like%20to%20order%20cooldrinks.';

export default function Contact({ t }) {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const name = form.name.trim();
    const email = form.email.trim();
    const message = form.message.trim();

    if (!name || !email || !message) {
      setError('Please fill in your name, email, and message.');
      return;
    }
    if (!EMAIL_REGEX.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    setError('');
    setSending(true);
    const result = await submitContactMessage({ name, email, message });
    setSending(false);
    if (!result.ok) {
      setError('Could not send your message right now. Please try again.');
      return;
    }
    setSubmitted(true);
    setForm({ name: '', email: '', message: '' });
  };

  return (
    <section
      id="contact"
      className="py-16 sm:py-20 border-t border-white/10 bg-[#0d1220]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-10 items-start">
        {/* Left Info */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#f3c98b]">
              {t.eyebrow}
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mt-1">
              {t.title}
            </h2>
            <p className="text-sm text-slate-400 mt-3 leading-relaxed">
              {t.desc}
            </p>
          </div>

          <div className="space-y-4">
            <div className="group flex items-start gap-3.5 p-4 rounded-2xl bg-[#131a27]/90 border border-white/10">
              <Icon3D icon={MapPin} tone="rose" size="md" />
              <div>
                <p className="text-sm font-semibold text-white">{t.brewery}</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Madathukulam to Dharapuram Main Road Kaniyur Bus stand opposite - 642203
                </p>
              </div>
            </div>

            <a
              href="mailto:jagatheessubramanian@gmail.com"
              className="group flex items-start gap-3.5 p-4 rounded-2xl bg-[#131a27]/90 border border-white/10 hover:border-[#e5bc7a]/40 transition-colors"
            >
              <Icon3D icon={Mail} tone="violet" size="md" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white">{t.email}</p>
                <p className="text-xs text-slate-400 mt-0.5 break-all">
                  jagatheessubramanian@gmail.com
                </p>
              </div>
            </a>

            <div className="grid sm:grid-cols-2 gap-4">
              <a
                href={PHONE_TEL}
                className="group flex items-start gap-3 p-4 rounded-2xl bg-[#131a27]/90 border border-white/10 hover:border-[#e5bc7a]/40 transition-colors"
              >
                <Icon3D icon={Phone} tone="emerald" size="sm" />
                <div>
                  <p className="text-xs font-semibold text-white">{t.phone}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{PHONE_DISPLAY}</p>
                </div>
              </a>
              <div className="group flex items-start gap-3 p-4 rounded-2xl bg-[#131a27]/90 border border-white/10">
                <Icon3D icon={Clock} tone="amber" size="sm" />
                <div>
                  <p className="text-xs font-semibold text-white">{t.hours}</p>
                  <p className="text-xs text-slate-400 mt-0.5">Mon–Sat, 9am–11pm</p>
                </div>
              </div>
            </div>

            {/* Direct WhatsApp & Call Action Buttons */}
            <div className="grid sm:grid-cols-2 gap-3 pt-1">
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#0b101b] font-bold text-sm transition-all shadow-lg shadow-emerald-500/20"
              >
                <MessageCircle className="w-4 h-4" />
                {t.whatsapp}
              </a>
              <a
                href={PHONE_TEL}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#1a2335] hover:bg-[#232f46] border border-[#e5bc7a]/35 text-[#f3d29b] font-bold text-sm transition-all"
              >
                <Phone className="w-4 h-4" />
                {t.callNow}
              </a>
            </div>
          </div>
        </div>

        {/* Right Form */}
        <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-[#131a27]/90 border border-white/10 shadow-[0_12px_40px_rgba(0,0,0,0.3)]">
          {submitted ? (
            <div
              role="status"
              aria-live="polite"
              className="py-10 text-center space-y-4"
            >
              <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center">
                <Check className="w-7 h-7 text-emerald-400" />
              </div>
              <h3 className="text-xl font-bold text-white font-display">
                Message Received (Demo)
              </h3>
              <p className="text-sm text-slate-400 max-w-md mx-auto">
                Thanks for reaching out! This contact form is a demo and does
                not send messages to a backend server.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-name"
                    className="text-xs font-medium text-slate-300"
                  >
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={form.name}
                    onChange={handleChange('name')}
                    placeholder="Alex Rivera"
                    className="w-full px-4 py-3 rounded-xl bg-[#0e1420] border border-white/10 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#e5bc7a]/60"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-email"
                    className="text-xs font-medium text-slate-300"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={form.email}
                    onChange={handleChange('email')}
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 rounded-xl bg-[#0e1420] border border-white/10 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#e5bc7a]/60"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="contact-message"
                  className="text-xs font-medium text-slate-300"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={form.message}
                  onChange={handleChange('message')}
                  placeholder="Tell us what flavors or pack sizes you're looking for..."
                  className="w-full px-4 py-3 rounded-xl bg-[#0e1420] border border-white/10 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#e5bc7a]/60 resize-none"
                />
              </div>

              {error && (
                <p role="alert" className="text-xs text-rose-400">
                  {error}
                </p>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                <p className="text-xs text-slate-400">
                  {isBackendConfigured
                    ? 'Connected to live backend.'
                    : t.demoNote}
                </p>
                <button
                  type="submit"
                  disabled={sending}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#f6d59e] to-[#d6a25e] hover:from-[#fae0b3] hover:to-[#e0ae6d] disabled:opacity-60 text-[#111722] font-bold text-sm transition-all cursor-pointer shrink-0"
                >
                  <Send className="w-4 h-4" />
                  {sending ? 'Sending...' : t.send}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
