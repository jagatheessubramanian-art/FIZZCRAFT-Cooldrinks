import React from 'react';
import { Snowflake, Leaf, Zap } from 'lucide-react';
import Icon3D from './Icon3D';

export default function CraftFeatures({ t }) {
  return (
    <section id="craft" className="py-16 sm:py-20 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#f3c98b]">
            {t.eyebrow}
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mt-1">
            {t.title}
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="group p-6 sm:p-7 rounded-2xl bg-[#131a27]/90 border border-white/10 hover:border-[#e5bc7a]/35 transition-colors">
            <Icon3D icon={Snowflake} tone="cyan" size="lg" className="mb-5" />
            <h3 className="text-lg font-bold text-white">{t.coldTitle}</h3>
            <p className="text-sm text-slate-400 mt-2 leading-relaxed">
              {t.coldDesc}
            </p>
          </div>
          <div className="group p-6 sm:p-7 rounded-2xl bg-[#131a27]/90 border border-white/10 hover:border-[#e5bc7a]/35 transition-colors">
            <Icon3D icon={Leaf} tone="emerald" size="lg" className="mb-5" />
            <h3 className="text-lg font-bold text-white">{t.realTitle}</h3>
            <p className="text-sm text-slate-400 mt-2 leading-relaxed">
              {t.realDesc}
            </p>
          </div>
          <div className="group p-6 sm:p-7 rounded-2xl bg-[#131a27]/90 border border-white/10 hover:border-[#e5bc7a]/35 transition-colors">
            <Icon3D icon={Zap} tone="gold" size="lg" className="mb-5" />
            <h3 className="text-lg font-bold text-white">{t.fizzTitle}</h3>
            <p className="text-sm text-slate-400 mt-2 leading-relaxed">
              {t.fizzDesc}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
