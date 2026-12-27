import React, { useState } from 'react';
import { Check, Mail } from 'lucide-react';
import {
  isBackendConfigured,
  submitNewsletterEmail,
} from '../lib/backend';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function Newsletter({ t }) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) {
      setError('Please enter your email address.');
      return;
    }
    if (!EMAIL_REGEX.test(trimmed)) {
      setError('Please enter a valid email address (e.g. you@example.com).');
      return;
    }
    setError('');
    setSaving(true);
    const result = await submitNewsletterEmail(trimmed);
    setSaving(false);
    if (!result.ok) {
      setError('Could not save your email right now. Please try again.');
      return;
    }
    setSubmittedEmail(trimmed);
    setEmail('');
  };

  return (
    <section className="py-16 border-t border-white/10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="newsletter-card p-6 sm:p-10 rounded-3xl bg-gradient-to-br from-[#e5bc7a]/12 via-[#131a27] to-[#1a2232] border border-[#e5bc7a]/25 text-center space-y-5">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            {t.title}
          </h2>
          <p className="text-sm text-slate-300 max-w-lg mx-auto">
            {t.desc} <strong className="text-[#f3c98b]">FIZZ10</strong>.
          </p>

          {submittedEmail ? (
            <div className="space-y-2.5">
              <div
                role="status"
                aria-live="polite"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-sm font-semibold max-w-full"
              >
                <Check className="w-4 h-4 shrink-0" />
                <span className="truncate">
                  Validated: {submittedEmail} (demo only)
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Demo only — no email was actually subscribed or sent to a
                backend server.
              </p>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              className="max-w-md mx-auto space-y-2.5"
            >
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    aria-label="Email address for drop alerts"
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? 'newsletter-error' : 'newsletter-note'}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder={t.placeholder}
                    className={`w-full pl-10 pr-4 py-3 rounded-xl bg-slate-950/80 border text-sm text-white placeholder:text-slate-400 focus:outline-none ${
                      error
                        ? 'border-rose-400 focus:border-rose-400'
                        : 'border-white/15 focus:border-amber-400'
                    }`}
                  />
                </div>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#f6d59e] to-[#d6a25e] hover:from-[#fae0b3] hover:to-[#e0ae6d] disabled:opacity-60 text-[#111722] font-bold text-sm transition-colors cursor-pointer shrink-0"
                >
                  {saving ? 'Saving...' : t.button}
                </button>
              </div>
              {error ? (
                <p
                  id="newsletter-error"
                  role="alert"
                  className="text-xs text-rose-400 text-left sm:text-center"
                >
                  {error}
                </p>
              ) : (
                <p id="newsletter-note" className="text-xs text-slate-400">
                  {isBackendConfigured
                    ? 'Connected to live drop alerts.'
                    : t.demoNote}
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
