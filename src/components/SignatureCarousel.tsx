import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, Plus, ShoppingBag } from 'lucide-react';
import { SIGNATURE_DISHES } from '../data/restaurantData';
import type { SignatureDish } from '../types';

interface SignatureCarouselProps {
  onAddToCart: (item: {
    id: string;
    name: string;
    variant: string;
    price: number;
    diet: 'veg' | 'non-veg' | 'egg';
  }) => void;
  onReserveClick: () => void;
}

const CAROUSEL_ITEMS = SIGNATURE_DISHES.filter((d) => d.isCarouselFeatured && d.theme);
const COUNT = CAROUSEL_ITEMS.length; // 5
const STEP_DEG = 360 / COUNT; // 72°

// Solve cubic-bezier(0.42, 0, 0.58, 1) numerically (Figma ease-in-out)
function cubicBezierEase(x: number): number {
  const x1 = 0.42;
  const y1 = 0.0;
  const x2 = 0.58;
  const y2 = 1.0;

  if (x <= 0) return 0;
  if (x >= 1) return 1;

  let t = x;
  for (let i = 0; i < 6; i++) {
    const cx = 3 * x1;
    const bx = 3 * (x2 - x1) - cx;
    const ax = 1 - cx - bx;
    const currentX = ((ax * t + bx) * t + cx) * t - x;
    const slope = (3 * ax * t + 2 * bx) * t + cx;
    if (Math.abs(slope) < 1e-6) break;
    t -= currentX / slope;
    t = Math.max(0, Math.min(1, t));
  }

  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  return ((ay * t + by) * t + cy) * t;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function lerpColor(a: string, b: string, t: number): string {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const bl = Math.round(b1 + (b2 - b1) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

export default function SignatureCarousel({ onAddToCart, onReserveClick }: SignatureCarouselProps) {
  const stageContainerRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const ringShadowRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const flavourRef = useRef<HTMLDivElement>(null);
  const eyebrowRef = useRef<HTMLDivElement>(null);
  const buyBtnRef = useRef<HTMLButtonElement>(null);
  const bowlRefs = useRef<Array<HTMLDivElement | null>>([]);
  const bowlShadowRefs = useRef<Array<HTMLDivElement | null>>([]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const stateRef = useRef({
    step: 0,
    phaseStart: performance.now(),
    lastNow: performance.now(),
    paused: false,
    manualTurn: null as null | { from: number; to: number; start: number },
    isPortrait: false,
    u: 1,
    stageW: 1440,
    stageH: 900,
    R: 430,
    big: 470,
    small: 292,
    bowlY: 418,
    cx: 720,
    cy: -12,
    D: 974,
    copyTop: 455,
    titleTop: 632,
  });

  useEffect(() => {
    stateRef.current.paused = paused;
    if (!paused) {
      stateRef.current.phaseStart = performance.now();
    }
  }, [paused]);

  useEffect(() => {
    const container = stageContainerRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const HOLD = prefersReduced ? 3000 : 1400;
    const TURN = prefersReduced ? 1 : 500;
    const BAND = (462.5 + 354) / 2 / 462.5; // 0.8827

    const computeLayout = () => {
      const W = container.clientWidth || window.innerWidth;
      const H = container.clientHeight || window.innerHeight;
      const isPortrait = W / H < 0.9;
      const st = stateRef.current;
      st.isPortrait = isPortrait;

      if (isPortrait) {
        const u = Math.min(W / 390, H / 760);
        const sh = H / u;
        st.u = u;
        st.stageW = 390;
        st.stageH = sh;
        st.R = 222;
        st.big = 256;
        st.small = 152;
        const stackH = st.big + 22 + 132 + 18 + 52;
        const top = 76;
        const avail = sh - 60 - top;
        st.bowlY = top + Math.max(0, (avail - stackH) * 0.42) + st.big / 2;
        st.cx = 390 / 2;
        st.cy = st.bowlY - st.R;
        st.D = (2 * st.R) / BAND;
        st.copyTop = st.bowlY + st.big / 2 + 20;
        st.titleTop = st.copyTop + 148;
      } else {
        const u = H < 560 ? Math.min(W / 1440, H / 770) : Math.min(W / 1440, H / 900);
        st.u = u;
        st.stageW = 1440;
        st.stageH = 900;
        st.R = 430;
        st.big = 468;
        st.small = 290;
        st.bowlY = 418;
        st.cx = 720;
        st.cy = st.bowlY - st.R;
        st.D = (2 * st.R) / BAND;
        st.copyTop = 455;
        st.titleTop = 638;
      }

      container.style.setProperty('--u', `${st.u}px`);

      // Fit display title width cleanly
      const titleEl = titleRef.current;
      if (titleEl) {
        titleEl.style.fontSize = '100px';
        const measured = titleEl.getBoundingClientRect().width;
        if (measured > 0) {
          const target = (isPortrait ? 344 : 1062) * st.u;
          titleEl.style.fontSize = `${(100 * target) / measured}px`;
        }
      }

      // Position ring & shadow masks
      const ro = (st.D / 2) * st.u;
      const ri = (st.D / 2) * (354 / 462.5) * st.u;
      if (ringRef.current) {
        ringRef.current.style.width = `${st.D * st.u}px`;
        ringRef.current.style.height = `${st.D * st.u}px`;
        const mask = `radial-gradient(circle closest-side, transparent ${Math.max(0, ri - 1)}px, #000 ${ri + 0.5}px, #000 ${Math.max(0, ro - 1.5)}px, transparent ${ro}px)`;
        ringRef.current.style.maskImage = mask;
        ringRef.current.style.webkitMaskImage = mask;
      }
      if (ringShadowRef.current) {
        ringShadowRef.current.style.width = `${st.D * st.u}px`;
        ringShadowRef.current.style.height = `${st.D * st.u}px`;
        ringShadowRef.current.style.background = `radial-gradient(circle closest-side, transparent ${Math.max(0, ri - 10 * st.u)}px, rgba(10,2,4,0.34) ${ri + 8 * st.u}px, rgba(10,2,4,0.34) ${ro - 4 * st.u}px, transparent ${ro + 18 * st.u}px)`;
      }
    };

    computeLayout();
    document.fonts?.ready?.then(() => computeLayout());
    window.addEventListener('resize', computeLayout);

    let rafId = 0;
    let lastActiveStep = 0;

    const renderFrame = (now: number) => {
      const st = stateRef.current;
      const gap = now - st.lastNow;
      st.lastNow = now;

      if (gap > 250) {
        st.phaseStart += gap;
        if (st.manualTurn) st.manualTurn.start += gap;
      }

      let p = st.step;
      if (st.manualTurn) {
        const elapsed = now - st.manualTurn.start;
        if (elapsed >= TURN) {
          st.step = ((st.manualTurn.to % COUNT) + COUNT) % COUNT;
          p = st.step;
          st.manualTurn = null;
          st.phaseStart = now;
        } else {
          const eased = cubicBezierEase(Math.max(0, Math.min(1, elapsed / TURN)));
          p = st.manualTurn.from + (st.manualTurn.to - st.manualTurn.from) * eased;
        }
      } else if (!st.paused) {
        const e = now - st.phaseStart;
        if (e < HOLD) {
          p = st.step;
        } else if (e < HOLD + TURN) {
          p = st.step + cubicBezierEase((e - HOLD) / TURN);
        } else {
          st.step = (st.step + 1) % COUNT;
          st.phaseStart = now;
          p = st.step;
        }
      }

      const normP = ((p % COUNT) + COUNT) % COUNT;
      const idx0 = Math.floor(normP) % COUNT;
      const idx1 = (idx0 + 1) % COUNT;
      const frac = normP - Math.floor(normP);

      const theme0 = CAROUSEL_ITEMS[idx0].theme!;
      const theme1 = CAROUSEL_ITEMS[idx1].theme!;
      const bg = lerpColor(theme0.bg, theme1.bg, frac);
      const ink = lerpColor(theme0.ink, theme1.ink, frac);

      container.style.backgroundColor = bg;
      container.style.setProperty('--c-bg', bg);
      container.style.setProperty('--c-ink', ink);

      const activeNow = frac < 0.5 ? idx0 : idx1;
      if (activeNow !== lastActiveStep) {
        lastActiveStep = activeNow;
        setActiveIndex(activeNow);
      }

      // Eyebrow / dish name swap animation
      if (flavourRef.current) {
        const item = CAROUSEL_ITEMS[activeNow];
        const lines = item.carouselLabel || [item.name.toUpperCase(), ''];
        const opacity = frac < 0.5 ? 1 - 2 * frac : 1 - 2 * (1 - frac);
        const shift = frac < 0.5 ? -2 * frac * 8 * st.u : 2 * (1 - frac) * 8 * st.u;
        flavourRef.current.style.opacity = `${Math.max(0, Math.min(1, opacity))}`;
        flavourRef.current.style.transform = `translateY(${shift}px)`;
        flavourRef.current.style.color = ink;
        const line1El = flavourRef.current.children[0] as HTMLElement | undefined;
        const line2El = flavourRef.current.children[1] as HTMLElement | undefined;
        if (line1El) line1El.textContent = lines[0];
        if (line2El) line2El.textContent = lines[1];
      }

      if (eyebrowRef.current) {
        eyebrowRef.current.style.color = ink;
      }
      if (titleRef.current) {
        titleRef.current.style.color = ink;
      }
      if (buyBtnRef.current) {
        buyBtnRef.current.style.color = ink;
        buyBtnRef.current.style.borderColor = ink;
      }

      // Transform rotating marble ring & static shadow
      const { u, cx, cy, D, R, big, small } = st;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate(${(cx - D / 2) * u}px, ${(cy - D / 2) * u}px) rotate(${normP * STEP_DEG}deg)`;
      }
      if (ringShadowRef.current) {
        ringShadowRef.current.style.transform = `translate(${(cx - D / 2) * u}px, ${(cy - D / 2 + 10) * u}px)`;
      }

      // Transform 5 circular bowls along the ring
      for (let i = 0; i < COUNT; i++) {
        let diff = (((i - normP) % COUNT) + COUNT) % COUNT;
        if (diff >= COUNT / 2) diff -= COUNT;
        const angleRad = ((90 - diff * STEP_DEG) * Math.PI) / 180;
        const x = cx + R * Math.cos(angleRad);
        const y = cy + R * Math.sin(angleRad);
        const ad = Math.abs(diff);
        const ratio = small / big;
        const scale = ad <= 1 ? 1 + (ratio - 1) * ad : ratio - (ad - 1) * 0.08;
        const rotation = (normP - i) * STEP_DEG;
        const z = 4 + Math.round(100 - ad * 20);

        const bowlEl = bowlRefs.current[i];
        if (bowlEl) {
          bowlEl.style.width = `${big * u}px`;
          bowlEl.style.height = `${big * u}px`;
          bowlEl.style.zIndex = `${z}`;
          bowlEl.style.transform = `translate(${(x - big / 2) * u}px, ${(y - big / 2) * u}px) scale(${scale}) rotate(${rotation}deg)`;
        }

        const shadowEl = bowlShadowRefs.current[i];
        if (shadowEl) {
          const sSize = big * 1.14 * u;
          shadowEl.style.width = `${sSize}px`;
          shadowEl.style.height = `${sSize}px`;
          shadowEl.style.zIndex = `${z - 1}`;
          shadowEl.style.transform = `translate(${x * u - sSize / 2}px, ${(y + 0.06 * big * scale) * u - sSize / 2}px) scale(${scale})`;
        }
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', computeLayout);
    };
  }, []);

  const triggerStep = (delta: number) => {
    const st = stateRef.current;
    const from = st.manualTurn ? st.manualTurn.to : st.step;
    st.manualTurn = {
      from,
      to: from + delta,
      start: performance.now(),
    };
  };

  const jumpTo = (index: number) => {
    const st = stateRef.current;
    let diff = index - st.step;
    if (diff > COUNT / 2) diff -= COUNT;
    if (diff < -COUNT / 2) diff += COUNT;
    if (diff === 0) return;
    triggerStep(diff);
  };

  const currentDish = CAROUSEL_ITEMS[activeIndex] ?? CAROUSEL_ITEMS[0];

  const handleAddSignature = (dish: SignatureDish) => {
    onAddToCart({
      id: dish.id,
      name: dish.name,
      variant: dish.portion,
      price: dish.price,
      diet: dish.diet,
    });
  };

  return (
    <section id="signatures" className="relative w-full">
      {/* PART 1: Full-Viewport Marble Lazy-Susan Signature Carousel */}
      <div
        ref={stageContainerRef}
        className="relative w-full h-[92svh] min-h-[600px] max-h-[940px] overflow-hidden select-none"
        style={{ backgroundColor: CAROUSEL_ITEMS[0].theme?.bg }}
        aria-label="Signature Dishes Rotating Marble Carousel"
      >
        {/* Subtle wavy line pattern */}
        <div className="carousel-waves absolute inset-0 opacity-60 pointer-events-none" />

        {/* Centered Scaled Design Stage */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[calc(390*var(--u,1px))] sm:w-[calc(1440*var(--u,1px))] h-full sm:h-[calc(900*var(--u,1px))]">
          {/* Ring Shadow */}
          <div ref={ringShadowRef} className="absolute left-0 top-0 rounded-full pointer-events-none" />

          {/* Procedural Cream & Gold Veined Marble Lazy-Susan Ring */}
          <div
            ref={ringRef}
            className="absolute left-0 top-0 rounded-full will-change-transform"
            style={{
              background:
                'conic-gradient(from 12deg, #f3ebdb 0deg, #dfd2bc 42deg, #faf5ea 94deg, #d7c7ad 138deg, #f5eee0 185deg, #cbb89a 230deg, #f7f0e2 280deg, #e1d4bd 326deg, #f3ebdb 360deg)',
              boxShadow: 'inset 0 0 28px rgba(90, 62, 28, 0.25)',
            }}
          >
            {/* Delicate royal marble veining & engraved tick marks */}
            <div
              className="w-full h-full rounded-full opacity-55"
              style={{
                background:
                  'repeating-conic-gradient(from 0deg, rgba(164,132,74,0.22) 0deg 1deg, transparent 1deg 36deg)',
              }}
            />
          </div>

          {/* Giant Overlapping Display Wordmark (sits BEHIND the front circular bowl!) */}
          <h2
            ref={titleRef}
            className="font-carousel-title absolute left-1/2 -translate-x-1/2 sm:left-[calc(190*var(--u,1px))] sm:translate-x-0 bottom-[calc(44*var(--u,1px))] sm:bottom-auto sm:top-[calc(642*var(--u,1px))] whitespace-nowrap leading-none tracking-[-0.01em] z-[3] pointer-events-none"
            style={{ color: CAROUSEL_ITEMS[0].theme?.ink }}
          >
            THE NAWAABS
          </h2>

          {/* Five Circular Signature Dish Bowls & Soft Drop Shadows */}
          {CAROUSEL_ITEMS.map((dish, idx) => (
            <div key={dish.id}>
              <div
                ref={(el) => {
                  bowlShadowRefs.current[idx] = el;
                }}
                className="absolute left-0 top-0 rounded-full pointer-events-none"
                style={{
                  background:
                    'radial-gradient(circle, rgba(12,4,6,0.48) 0%, rgba(12,4,6,0.2) 50%, transparent 72%)',
                }}
              />
              <div
                ref={(el) => {
                  bowlRefs.current[idx] = el;
                }}
                className="absolute left-0 top-0 rounded-full overflow-hidden will-change-transform cursor-pointer ring-2 ring-[#E5C358]/55 shadow-2xl"
                onClick={() => jumpTo(idx)}
                title={`Focus ${dish.name}`}
              >
                <img
                  src={dish.image}
                  alt={dish.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover pointer-events-none"
                  style={{ transform: `scale(${dish.circleScale ?? 1.32})` }}
                />
              </div>
            </div>
          ))}

          {/* Static Decorative Culinary Props at Edges (Antique Gold Spoons & Royal Spices) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 120 120"
            className="hidden sm:block absolute left-[calc(70*var(--u,1px))] top-[calc(755*var(--u,1px))] w-[calc(175*var(--u,1px))] h-[calc(130*var(--u,1px))] z-[6] pointer-events-none drop-shadow-[0_8px_12px_rgba(12,4,6,0.35)] -rotate-[18deg]"
          >
            <ellipse cx="86" cy="36" rx="22" ry="15" transform="rotate(-24 86 36)" fill="url(#goldSpoonL)" />
            <ellipse cx="86" cy="36" rx="14" ry="8" transform="rotate(-24 86 36)" fill="rgba(120,86,20,0.28)" />
            <path d="M68 47 L16 86 C11 89 15 95 21 91 L72 52 Z" fill="url(#goldSpoonL)" />
            <defs>
              <linearGradient id="goldSpoonL" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFF0B8" />
                <stop offset="50%" stopColor="#D4AF37" />
                <stop offset="100%" stopColor="#8C6614" />
              </linearGradient>
            </defs>
          </svg>
          <svg
            aria-hidden="true"
            viewBox="0 0 120 120"
            className="hidden sm:block absolute left-[calc(1195*var(--u,1px))] top-[calc(755*var(--u,1px))] w-[calc(175*var(--u,1px))] h-[calc(130*var(--u,1px))] z-[6] pointer-events-none drop-shadow-[0_8px_12px_rgba(12,4,6,0.35)] rotate-[18deg] scale-x-[-1]"
          >
            <ellipse cx="86" cy="36" rx="22" ry="15" transform="rotate(-24 86 36)" fill="url(#goldSpoonR)" />
            <ellipse cx="86" cy="36" rx="14" ry="8" transform="rotate(-24 86 36)" fill="rgba(120,86,20,0.28)" />
            <path d="M68 47 L16 86 C11 89 15 95 21 91 L72 52 Z" fill="url(#goldSpoonR)" />
            <defs>
              <linearGradient id="goldSpoonR" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFF0B8" />
                <stop offset="50%" stopColor="#D4AF37" />
                <stop offset="100%" stopColor="#8C6614" />
              </linearGradient>
            </defs>
          </svg>

          {/* Left Star Anise decorative prop */}
          <svg
            aria-hidden="true"
            viewBox="0 0 80 80"
            className="hidden md:block absolute left-[calc(72*var(--u,1px))] top-[calc(330*var(--u,1px))] w-[calc(76*var(--u,1px))] h-[calc(76*var(--u,1px))] z-[6] pointer-events-none opacity-85 drop-shadow-[0_8px_10px_rgba(12,4,6,0.4)]"
          >
            <g transform="translate(40,40)">
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <path
                  key={deg}
                  d="M0 0 C5 -12 5 -26 0 -31 C-5 -26 -5 -12 0 0"
                  fill="#5E2C12"
                  stroke="#D4AF37"
                  strokeWidth="0.8"
                  transform={`rotate(${deg})`}
                />
              ))}
              <circle r="6" fill="#3B1A09" stroke="#D4AF37" strokeWidth="1" />
            </g>
          </svg>

          {/* Right Saffron & Mint sprig decorative prop */}
          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            className="hidden md:block absolute left-[calc(1272*var(--u,1px))] top-[calc(336*var(--u,1px))] w-[calc(92*var(--u,1px))] h-[calc(92*var(--u,1px))] z-[6] pointer-events-none opacity-85 drop-shadow-[0_8px_10px_rgba(12,4,6,0.35)]"
          >
            <path d="M22 76 Q46 52 72 24" stroke="#3F6E42" strokeWidth="2.4" fill="none" />
            <ellipse cx="44" cy="40" rx="18" ry="9" transform="rotate(-38 44 40)" fill="#4D8A4E" />
            <ellipse cx="58" cy="54" rx="16" ry="8" transform="rotate(24 58 54)" fill="#3E763F" />
            <ellipse cx="69" cy="28" rx="13" ry="7" transform="rotate(-28 69 28)" fill="#5EA05F" />
            <path d="M26 24 Q42 18 52 28" stroke="#E86A2C" strokeWidth="2" fill="none" strokeLinecap="round" />
            <path d="M18 32 Q36 28 46 38" stroke="#F49B35" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          </svg>

          {/* Eyebrow + Dish Name + Add Button (Desktop: left column; Mobile: centered below bowl) */}
          <div
            ref={eyebrowRef}
            className="font-carousel-sans absolute left-1/2 -translate-x-1/2 sm:left-[calc(158*var(--u,1px))] sm:translate-x-0 bottom-[calc(238*var(--u,1px))] sm:bottom-auto sm:top-[calc(455*var(--u,1px))] z-[7] flex items-center gap-[calc(14*var(--u,1px))] font-semibold tracking-[0.38em] uppercase text-[max(9px,calc(14*var(--u,1px)))] whitespace-nowrap"
            style={{ color: CAROUSEL_ITEMS[0].theme?.ink }}
          >
            <span className="h-[1.5px] w-[calc(38*var(--u,1px))] sm:w-[calc(54*var(--u,1px))] bg-current" />
            <span>{currentDish.theme?.eyebrow ?? 'SIGNATURE'}</span>
            <span className="h-[1.5px] w-[calc(38*var(--u,1px))] sm:w-[calc(54*var(--u,1px))] bg-current" />
          </div>

          <div
            ref={flavourRef}
            className="font-carousel-sans absolute left-0 right-0 text-center sm:text-left sm:left-[calc(190*var(--u,1px))] sm:right-auto bottom-[calc(168*var(--u,1px))] sm:bottom-auto sm:top-[calc(497*var(--u,1px))] z-[7] font-bold tracking-[0.18em] leading-[1.24] text-[max(14px,calc(22*var(--u,1px)))]"
            style={{ color: CAROUSEL_ITEMS[0].theme?.ink }}
          >
            <div>{CAROUSEL_ITEMS[0].carouselLabel?.[0]}</div>
            <div>{CAROUSEL_ITEMS[0].carouselLabel?.[1]}</div>
          </div>

          <button
            ref={buyBtnRef}
            type="button"
            onClick={() => handleAddSignature(currentDish)}
            className="font-carousel-sans absolute left-1/2 -translate-x-1/2 sm:left-[calc(190*var(--u,1px))] sm:translate-x-0 bottom-[calc(108*var(--u,1px))] sm:bottom-auto sm:top-[calc(574*var(--u,1px))] w-[calc(168*var(--u,1px))] h-[calc(48*var(--u,1px))] min-w-[144px] min-h-[42px] border-2 rounded-lg bg-transparent font-semibold tracking-[0.16em] text-[max(10px,calc(13*var(--u,1px)))] z-[8] transition-all hover:bg-[#D4AF37] hover:text-[#1A0709] hover:border-[#D4AF37] cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap"
            style={{
              color: CAROUSEL_ITEMS[0].theme?.ink,
              borderColor: CAROUSEL_ITEMS[0].theme?.ink,
            }}
          >
            <Plus className="w-3.5 h-3.5" />
            ADD · ₹{currentDish.price}
          </button>
        </div>

        {/* Vignette Overlay */}
        <div
          className="absolute inset-0 pointer-events-none z-[5]"
          style={{
            background:
              'radial-gradient(ellipse 75% 70% at 50% 45%, transparent 52%, rgba(14,4,6,0.42) 100%)',
          }}
        />

        {/* Interactive Carousel Controls (Top Corners & Bottom Indicator Dots) */}
        <div className="absolute top-6 left-5 sm:left-10 z-20 flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => triggerStep(-1)}
            aria-label="Previous signature dish"
            className="w-11 h-11 md:w-12 md:h-12 border border-white/45 rounded-xl bg-black/15 hover:bg-white/15 text-white grid place-items-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => triggerStep(1)}
            aria-label="Next signature dish"
            className="w-11 h-11 md:w-12 md:h-12 border border-white/45 rounded-xl bg-black/15 hover:bg-white/15 text-white grid place-items-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? 'Resume auto rotation' : 'Pause auto rotation'}
          className="absolute top-6 right-5 sm:right-10 z-20 w-11 h-11 md:w-12 md:h-12 border border-white/45 rounded-xl bg-black/15 hover:bg-white/15 text-white grid place-items-center transition-colors cursor-pointer"
        >
          {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
        </button>

        {/* Subtle Dish Jump Selector at Bottom */}
        <div className="absolute bottom-3 sm:bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
          {CAROUSEL_ITEMS.map((dish, idx) => (
            <button
              key={dish.id}
              type="button"
              onClick={() => jumpTo(idx)}
              aria-label={`View ${dish.name}`}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                activeIndex === idx ? 'w-8 bg-[#F6E29C]' : 'w-2 bg-white/40 hover:bg-white/70'
              }`}
            />
          ))}
        </div>
      </div>

      {/* PART 2: All 7 Exact Signature Dishes Showcase Grid */}
      <div className="bg-[#1F080B] py-20 md:py-24 border-t border-[#D4AF37]/25">
        <div className="max-w-7xl mx-auto px-5 md:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <div className="flex items-center gap-3 text-xs tracking-[0.22em] uppercase text-[#E5C358] font-medium mb-3">
                <span className="h-px w-10 bg-[#D4AF37]/70" />
                <span>Chef Naved Patel&apos;s Selection</span>
              </div>
              <h3 className="font-royal text-[clamp(2rem,3.6vw,3rem)] font-semibold text-[#FCF7EC] leading-tight">
                All Seven Signature Dishes
              </h3>
            </div>
            <p className="text-sm text-[#F2E5CF]/75 max-w-md leading-relaxed">
              Heirloom recipes perfected over generations of Mughlai and Awadhi hospitality — from slow-braised Nalli Nihari to our signature Charcoal Tangdi.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {SIGNATURE_DISHES.map((dish) => (
              <article
                key={dish.id}
                className="group bg-[#2A0B10] border border-[#D4AF37]/20 hover:border-[#D4AF37]/55 transition-all duration-200 flex flex-col overflow-hidden"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#190609] relative">
                  <img
                    src={dish.image}
                    alt={dish.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                  />
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#E5C358]/85 mb-2">
                    <span className="uppercase tracking-wider font-medium">
                      {dish.diet === 'veg' ? 'Vegetarian' : 'Non-Veg'}
                    </span>
                    <span aria-hidden="true" className="text-[#D4AF37]/40">·</span>
                    <span className="truncate text-[#F2E5CF]/70">{dish.portion}</span>
                  </div>

                  <h4 className="font-royal text-2xl font-semibold text-[#FCF7EC] mb-2 leading-snug">
                    {dish.name}
                  </h4>

                  <p className="text-sm text-[#F2E5CF]/78 leading-relaxed flex-1 mb-5">
                    {dish.description}
                  </p>

                  <div className="pt-4 border-t border-[#D4AF37]/15 flex items-center justify-between gap-3">
                    <span className="text-lg font-semibold text-[#F6E29C] tabular-nums">
                      ₹{dish.price.toFixed(2)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleAddSignature(dish)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold tracking-wider uppercase border border-[#D4AF37]/60 text-[#F6E29C] hover:bg-[#D4AF37] hover:text-[#1A0709] transition-colors rounded-sm cursor-pointer whitespace-nowrap"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      Add
                    </button>
                  </div>
                </div>
              </article>
            ))}

            {/* 8th Balanced Slot: Royal Tasting Table Invite */}
            <div className="bg-gradient-to-br from-[#47111A] to-[#23070B] border border-[#D4AF37]/40 p-6 flex flex-col justify-between text-center">
              <div>
                <p className="text-xs tracking-[0.22em] uppercase text-[#E5C358] font-medium mb-3">
                  Dine In Grandeur
                </p>
                <h4 className="font-royal text-3xl font-semibold text-[#FCF7EC] leading-snug mb-3">
                  Experience the Royal Dastarkhwan
                </h4>
                <p className="text-sm text-[#F2E5CF]/80 leading-relaxed">
                  Pair our signature kebabs and biryanis with warm ulta tawa paratha and saffron firni inside our Tajganj dining hall.
                </p>
              </div>
              <button
                type="button"
                onClick={onReserveClick}
                className="mt-6 w-full py-3 bg-[#D4AF37] hover:bg-[#E5C358] text-[#1A0709] text-xs font-semibold tracking-wider uppercase rounded-sm transition-colors cursor-pointer"
              >
                Book Your Table
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
