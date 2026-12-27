import React from 'react';

const TONE_CLASSES = {
  gold: 'from-[#fde68a] via-[#f3c98b] to-[#b45309] text-[#1a1204] shadow-[#f3c98b]/30',
  amber: 'from-[#fcd34d] via-[#f59e0b] to-[#b45309] text-[#1c1002] shadow-amber-500/35',
  orange: 'from-[#fdba74] via-[#f97316] to-[#c2410c] text-[#220a02] shadow-orange-500/35',
  cyan: 'from-[#a5f3fc] via-[#22d3ee] to-[#0e7490] text-[#05232c] shadow-cyan-500/35',
  emerald: 'from-[#a7f3d0] via-[#10b981] to-[#047857] text-[#04241a] shadow-emerald-500/35',
  rose: 'from-[#fecdd3] via-[#fb7185] to-[#be123c] text-[#2b0611] shadow-rose-500/35',
  violet: 'from-[#ddd6fe] via-[#a78bfa] to-[#6d28d9] text-[#1c0b3a] shadow-violet-500/35',
  slate: 'from-[#cbd5e1] via-[#64748b] to-[#334155] text-white shadow-slate-500/25',
};

const SIZE_CLASSES = {
  xs: { box: 'w-6 h-6 rounded-lg', icon: 'w-3.5 h-3.5' },
  sm: { box: 'w-7 h-7 rounded-lg', icon: 'w-3.5 h-3.5' },
  md: { box: 'w-9 h-9 rounded-xl', icon: 'w-4 h-4' },
  lg: { box: 'w-12 h-12 rounded-2xl', icon: 'w-6 h-6' },
};

export default function Icon3D({
  icon: Icon,
  tone = 'gold',
  size = 'sm',
  className = '',
  active = false,
}) {
  const toneClass = TONE_CLASSES[tone] || TONE_CLASSES.gold;
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.sm;

  return (
    <span
      className={`icon-3d inline-flex items-center justify-center shrink-0 bg-gradient-to-br ${toneClass} ${sizeClass.box} ${
        active ? 'scale-105 ring-2 ring-white/40' : ''
      } ${className}`}
      aria-hidden="true"
    >
      <Icon className={`${sizeClass.icon} drop-shadow-[0_1px_1px_rgba(255,255,255,0.4)]`} strokeWidth={2.3} />
    </span>
  );
}
