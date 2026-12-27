import React, { useEffect, useMemo, useRef, useState } from 'react';
import './Loader.css';

const LOADER_DURATION = 2600;
const Y_EMPTY = 274;
const Y_FULL = 48;

const STATUS_MESSAGES = [
  'Chilling the bottles...',
  'Squeezing fresh lime...',
  'Adding extra fizz...',
  'Ready to refresh!',
];

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function seededRand(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export default function Loader({ onComplete }) {
  const [percent, setPercent] = useState(0);
  const [statusIndex, setStatusIndex] = useState(0);
  const [isSwitching, setIsSwitching] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [isHiding, setIsHiding] = useState(false);

  const liquidRef = useRef(null);
  const glassRef = useRef(null);
  const lastMsgRef = useRef(0);

  const bubbles = useMemo(() => {
    const rand = seededRand(2026);
    return Array.from({ length: 26 }, (_, i) => ({
      id: i,
      cx: (66 + rand() * 88).toFixed(1),
      cy: (240 + rand() * 34).toFixed(1),
      r: (1.6 + rand() * 3.8).toFixed(1),
      dur: `${(1.5 + rand() * 1.9).toFixed(2)}s`,
      delay: `${(-rand() * 2.5).toFixed(2)}s`,
      sway: `${(rand() * 16 - 8).toFixed(1)}px`,
    }));
  }, []);

  useEffect(() => {
    let rafId = null;
    let hideTimeout = null;
    let doneTimeout = null;
    let msgTimeout = null;
    const burstTimers = [];

    const triggerFizzBurst = () => {
      const el = glassRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const originX = rect.left + rect.width / 2;
      const originY = rect.top + rect.height / 2;
      const rand = seededRand(999);

      for (let i = 0; i < 20; i += 1) {
        const dot = document.createElement('div');
        dot.className = 'fc-fizz-burst-particle';
        const size = 4 + rand() * 8;
        const angle = rand() * Math.PI * 2;
        const distance = 90 + rand() * 180;
        dot.style.width = `${size}px`;
        dot.style.height = `${size}px`;
        dot.style.left = `${originX}px`;
        dot.style.top = `${originY}px`;
        dot.style.setProperty('--dx', `${Math.cos(angle) * distance}px`);
        dot.style.setProperty('--dy', `${Math.sin(angle) * distance}px`);
        document.body.appendChild(dot);
        burstTimers.push(setTimeout(() => dot.remove(), 800));
      }
    };

    const switchStatus = (idx) => {
      if (idx === lastMsgRef.current) return;
      lastMsgRef.current = idx;
      setIsSwitching(true);
      msgTimeout = setTimeout(() => {
        setStatusIndex(idx);
        setIsSwitching(false);
      }, 150);
    };

    const startTime = performance.now();

    const tick = (now) => {
      const elapsed = now - startTime;
      const rawProgress = Math.min(elapsed / LOADER_DURATION, 1);
      const eased = easeInOutCubic(rawProgress);
      const nextPercent = Math.round(eased * 100);

      setPercent(nextPercent);

      if (liquidRef.current) {
        const currentY = Y_EMPTY - eased * (Y_EMPTY - Y_FULL);
        liquidRef.current.setAttribute(
          'transform',
          `translate(0, ${currentY.toFixed(2)})`
        );
      }

      if (nextPercent < 32) {
        switchStatus(0);
      } else if (nextPercent < 66) {
        switchStatus(1);
      } else if (nextPercent < 96) {
        switchStatus(2);
      } else {
        switchStatus(3);
      }

      if (rawProgress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setIsReady(true);
        triggerFizzBurst();
        hideTimeout = setTimeout(() => {
          setIsHiding(true);
          doneTimeout = setTimeout(() => {
            if (onComplete) onComplete();
          }, 860);
        }, 420);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (hideTimeout) clearTimeout(hideTimeout);
      if (doneTimeout) clearTimeout(doneTimeout);
      if (msgTimeout) clearTimeout(msgTimeout);
      burstTimers.forEach((id) => clearTimeout(id));
    };
  }, [onComplete]);

  return (
    <div
      className={`fc-loader-overlay ${isHiding ? 'is-hiding' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Loading FIZZCRAFT website"
    >
      {/* Ambient Orbs & Noise */}
      <div className="fc-loader-orb w-[340px] h-[340px] md:w-[520px] md:h-[520px] -top-24 -left-24" />
      <div className="fc-loader-orb w-[300px] h-[300px] md:w-[460px] md:h-[460px] bottom-0 right-0" />
      <div className="fc-loader-noise" />

      {/* Brand Wordmark */}
      <div className="relative z-10 mb-5 flex items-center gap-2 tracking-[0.26em] text-xs font-semibold uppercase text-white/75">
        <span
          className="inline-block w-2 h-2 rounded-full"
          style={{
            background: 'var(--lc-accent)',
            boxShadow: '0 0 12px var(--lc-accent)',
          }}
        />
        <span>FIZZCRAFT</span>
      </div>

      {/* Animated SVG Soda Glass */}
      <div
        ref={glassRef}
        className={`fc-glass-wrapper relative z-10 w-[180px] h-[250px] sm:w-[210px] sm:h-[290px] ${
          isReady ? 'is-ready' : ''
        }`}
      >
        <svg
          viewBox="0 0 220 300"
          className="w-full h-full overflow-visible"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="fcLiquidGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fde68a" />
              <stop offset="50%" stopColor="#f3c98b" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>

            <linearGradient id="fcGlassShine" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.28)" />
              <stop offset="30%" stopColor="rgba(255,255,255,0.06)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0)" />
            </linearGradient>

            <clipPath id="fcGlassInnerClip">
              <path d="M52 46 L168 46 L154 252 C153 262 144 270 134 270 L86 270 C76 270 67 262 66 252 Z" />
            </clipPath>
          </defs>

          {/* Striped Eco Straw */}
          <g transform="rotate(9 132 100)">
            <rect
              x="128"
              y="6"
              width="13"
              height="190"
              rx="6"
              fill="#f8fafc"
              opacity="0.92"
            />
            <g fill="#f3c98b" opacity="0.9">
              <polygon points="128,28 141,18 141,28 128,38" />
              <polygon points="128,54 141,44 141,54 128,64" />
              <polygon points="128,80 141,70 141,80 128,90" />
              <polygon points="128,106 141,96 141,106 128,116" />
            </g>
          </g>

          {/* Glass Back Wall */}
          <path
            d="M46 42 L174 42 L159 256 C158 268 148 278 136 278 L84 278 C72 278 62 268 61 256 Z"
            fill="rgba(255,255,255,0.06)"
          />

          {/* Clipped Liquid, Waves, Ice Cubes & Rising Bubbles */}
          <g clipPath="url(#fcGlassInnerClip)">
            <g ref={liquidRef} transform={`translate(0, ${Y_EMPTY})`}>
              {/* Back Wave */}
              <g className="fc-wave-back">
                <path
                  d="M -160 8 Q -120 -10 -80 8 T 0 8 T 80 8 T 160 8 T 240 8 T 320 8 T 400 8 L 400 280 L -160 280 Z"
                  fill="rgba(214, 162, 94, 0.5)"
                />
              </g>

              {/* Front Wave + Main Liquid Body */}
              <g className="fc-wave-front">
                <path
                  d="M -160 12 Q -120 -4 -80 12 T 0 12 T 80 12 T 160 12 T 240 12 T 320 12 T 400 12 L 400 280 L -160 280 Z"
                  fill="url(#fcLiquidGrad)"
                />
                <path
                  d="M -160 12 Q -120 -4 -80 12 T 0 12 T 80 12 T 160 12 T 240 12 T 320 12 T 400 12"
                  stroke="#fffbeb"
                  strokeWidth="3"
                  strokeLinecap="round"
                  fill="none"
                  opacity="0.78"
                />
              </g>

              {/* Floating Bobbing Ice Cubes */}
              <g className="fc-ice-cube" style={{ '--rot': '-14deg' }}>
                <rect
                  x="76"
                  y="18"
                  width="34"
                  height="34"
                  rx="9"
                  fill="rgba(255,255,255,0.28)"
                  stroke="rgba(255,255,255,0.58)"
                  strokeWidth="1.5"
                />
                <rect
                  x="82"
                  y="23"
                  width="12"
                  height="6"
                  rx="3"
                  fill="rgba(255,255,255,0.45)"
                />
              </g>

              <g className="fc-ice-cube fc-ice-cube-2" style={{ '--rot': '18deg' }}>
                <rect
                  x="116"
                  y="26"
                  width="30"
                  height="30"
                  rx="8"
                  fill="rgba(255,255,255,0.22)"
                  stroke="rgba(255,255,255,0.5)"
                  strokeWidth="1.5"
                />
                <rect
                  x="122"
                  y="31"
                  width="10"
                  height="5"
                  rx="2.5"
                  fill="rgba(255,255,255,0.42)"
                />
              </g>

              <g className="fc-ice-cube fc-ice-cube-3" style={{ '--rot': '-6deg' }}>
                <rect
                  x="96"
                  y="62"
                  width="26"
                  height="26"
                  rx="7"
                  fill="rgba(255,255,255,0.16)"
                  stroke="rgba(255,255,255,0.38)"
                  strokeWidth="1.2"
                />
              </g>
            </g>

            {/* Rising Carbonation Bubbles */}
            <g>
              {bubbles.map((b) => (
                <circle
                  key={b.id}
                  cx={b.cx}
                  cy={b.cy}
                  r={b.r}
                  fill="rgba(255, 255, 255, 0.78)"
                  className="fc-svg-bubble"
                  style={{
                    '--dur': b.dur,
                    '--delay': b.delay,
                    '--sway': b.sway,
                  }}
                />
              ))}
            </g>
          </g>

          {/* Left Glossy Specular Highlight */}
          <path
            d="M56 54 L76 54 L84 252 C84 258 80 262 74 260 C68 258 66 252 65 246 Z"
            fill="url(#fcGlassShine)"
          />

          {/* Outer Glass Outline */}
          <path
            d="M46 42 L174 42 L159 256 C158 268 148 278 136 278 L84 278 C72 278 62 268 61 256 Z"
            stroke="rgba(255,255,255,0.55)"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />

          {/* Top Rim */}
          <ellipse
            cx="110"
            cy="42"
            rx="64"
            ry="7"
            fill="rgba(255,255,255,0.08)"
            stroke="rgba(255,255,255,0.65)"
            strokeWidth="2.5"
          />

          {/* Base Reflection */}
          <path
            d="M66 258 L154 258 C153 266 146 273 137 273 L83 273 C74 273 67 266 66 258 Z"
            fill="rgba(255,255,255,0.16)"
          />

          {/* Exterior Condensation Droplets */}
          <g fill="rgba(255,255,255,0.55)">
            <circle cx="58" cy="112" r="2.2" />
            <circle cx="62" cy="128" r="1.4" />
            <circle cx="55" cy="168" r="2.6" />
            <ellipse cx="164" cy="96" rx="1.8" ry="2.6" />
            <circle cx="158" cy="154" r="2" />
            <circle cx="162" cy="176" r="1.3" />
            <circle cx="148" cy="212" r="2.4" />
            <circle cx="72" cy="204" r="1.8" />
          </g>
        </svg>
      </div>

      {/* Counter & Status Copy */}
      <div className="relative z-10 mt-4 flex flex-col items-center text-center px-6">
        <div className="font-display text-5xl sm:text-6xl font-extrabold tracking-tight tabular-nums leading-none text-white">
          <span>{percent}</span>
          <span
            className="text-2xl sm:text-3xl align-top ml-0.5"
            style={{ color: '#f3c98b' }}
          >
            %
          </span>
        </div>

        <p
          className={`fc-loader-status mt-3 text-sm sm:text-base font-medium text-white/75 tracking-wide min-h-[24px] ${
            isSwitching ? 'is-switching' : ''
          }`}
        >
          {STATUS_MESSAGES[statusIndex]}
        </p>

        {/* Slim Progress Bar */}
        <div className="mt-4 w-48 sm:w-56 h-1.5 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full"
            style={{
              width: `${percent}%`,
              background: 'linear-gradient(90deg, #b45309, #f3c98b)',
            }}
          />
        </div>
      </div>
    </div>
  );
}
