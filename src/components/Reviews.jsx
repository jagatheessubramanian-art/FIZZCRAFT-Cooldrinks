import React from 'react';
import { Star } from 'lucide-react';

export default function Reviews({ testimonials, t }) {
  return (
    <section
      id="reviews"
      className="py-16 sm:py-20 border-t border-white/10 bg-[#0d1220]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#f3c98b]">
              {t.eyebrow}
            </p>
            <h2 className="text-3xl font-bold text-white mt-1">
              {t.title}
            </h2>
          </div>
          <p className="text-sm text-slate-400">{t.summary}</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((review) => (
            <div
              key={review.name}
              className="p-6 rounded-2xl bg-[#131a27]/90 border border-white/10 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex gap-1" aria-label={`${review.rating} out of 5 stars`}>
                  {Array.from({ length: review.rating }).map((_, i) => (
                    <Star
                      key={i}
                      className="w-4 h-4 text-[#f3c98b] fill-[#f3c98b]"
                    />
                  ))}
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">
                  &ldquo;{review.quote}&rdquo;
                </p>
              </div>
              <div>
                <p className="text-sm font-bold text-white">{review.name}</p>
                <p className="text-xs text-slate-400">{review.role}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
