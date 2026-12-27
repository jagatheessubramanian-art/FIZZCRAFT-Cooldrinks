import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';

export default function Footer({ t }) {
  return (
    <footer className="border-t border-white/10 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-400">
        <div className="flex items-center gap-2 text-slate-300 font-semibold font-display">
          <Sparkles className="w-4 h-4 text-[#f3c98b]" />
          FIZZCRAFT Cooldrinks
        </div>
        <p className="text-center">{t.copyright}</p>
        <a
          href="#showcase"
          className="inline-flex items-center gap-1 text-[#f3c98b] hover:text-[#fae0b3] transition-colors"
        >
          {t.backTop} <ArrowRight className="w-3.5 h-3.5" />
        </a>
      </div>
    </footer>
  );
}
