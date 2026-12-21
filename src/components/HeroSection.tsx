import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ShoppingBag, Star } from 'lucide-react';
import { RESTAURANT_INFO, SIGNATURE_DISHES } from '../data/restaurantData';

interface HeroSectionProps {
  onReserveClick: () => void;
  onAddToCart?: (item: {
    id: string;
    name: string;
    variant: string;
    price: number;
    diet: 'veg' | 'non-veg' | 'egg';
  }) => void;
}

const FEATURED_DISH = SIGNATURE_DISHES[0]; // Nalli Nihari

const STAGES = [
  { id: 0, code: '01', label: 'The Royal Welcome' },
  { id: 1, code: '02', label: 'Dawn of the Nawabs' },
  { id: 2, code: '03', label: 'Saffron & Slow Simmer' },
  { id: 3, code: '04', label: 'Served Royal · ₹499' },
];

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export default function HeroSection({ onReserveClick, onAddToCart }: HeroSectionProps) {
  const wrapperRef = useRef<HTMLElement>(null);
  const bgImgRef = useRef<HTMLImageElement>(null);
  const logoGlideRef = useRef<HTMLDivElement>(null);
  const dishWrapRef = useRef<HTMLDivElement>(null);
  const dishRingOuterRef = useRef<HTMLDivElement>(null);
  const dishRingInnerRef = useRef<HTMLDivElement>(null);
  const dishImgRef = useRef<HTMLImageElement>(null);
  const stage1Ref = useRef<HTMLDivElement>(null);
  const stage2Ref = useRef<HTMLDivElement>(null);
  const stage3Ref = useRef<HTMLDivElement>(null);
  const stage4Ref = useRef<HTMLDivElement>(null);
  const bottomBarRef = useRef<HTMLDivElement>(null);
  const progressLineRef = useRef<HTMLDivElement>(null);

  const [activeStage, setActiveStage] = useState(0);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let targetP = 0;
    let currentP = 0;
    let rafId = 0;
    let lastStage = 0;

    const readScroll = () => {
      const rect = wrapper.getBoundingClientRect();
      const scrollable = Math.max(1, wrapper.offsetHeight - window.innerHeight);
      targetP = clamp01(-rect.top / scrollable);
    };

    const applyTransforms = (p: number) => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const isDesktop = vw >= 1024;
      const isWideTablet = vw >= 768 && vw < 1024;

      // Active stage indicator
      const stageIdx = p < 0.24 ? 0 : p < 0.5 ? 1 : p < 0.76 ? 2 : 3;
      if (stageIdx !== lastStage) {
        lastStage = stageIdx;
        setActiveStage(stageIdx);
      }

      // Progress rail fill
      if (progressLineRef.current) {
        progressLineRef.current.style.transform = `scaleY(${p})`;
      }

      // Subtle background parallax zoom
      if (bgImgRef.current) {
        const bgScale = lerp(1.02, 1.12, p);
        const bgY = lerp(0, -28, p);
        bgImgRef.current.style.transform = `translate3d(0, ${bgY}px, 0) scale(${bgScale})`;
      }

      // SMOOTH LOGO GLIDE: starts centered in Stage 1, glides cleanly to docked top-center position!
      const logoT = smoothstep(0.03, 0.24, p);
      if (logoGlideRef.current) {
        // Vertical anchor is top: 0 with left-1/2 -translate-x-1/2
        const startY = isDesktop ? Math.max(118, vh * 0.175) : Math.max(92, vh * 0.13);
        const endY = isDesktop ? 84 : 74; // sits cleanly right below the fixed navbar
        const logoY = lerp(startY, endY, logoT);
        const logoScale = lerp(1, isDesktop ? 0.52 : 0.48, logoT);
        logoGlideRef.current.style.transform = `translate3d(-50%, ${logoY}px, 0) scale(${logoScale})`;
      }

      // Stage 1 copy fades gently up
      const s1Out = smoothstep(0.06, 0.24, p);
      const s1Opacity = 1 - s1Out;
      if (stage1Ref.current) {
        stage1Ref.current.style.opacity = `${s1Opacity}`;
        stage1Ref.current.style.transform = `translate3d(0, ${lerp(0, -40, s1Out)}px, 0)`;
        stage1Ref.current.style.pointerEvents = s1Opacity > 0.25 ? 'auto' : 'none';
      }

      if (bottomBarRef.current) {
        bottomBarRef.current.style.opacity = `${1 - smoothstep(0.04, 0.16, p)}`;
      }

      // Stage 2 copy (RIGHT half on desktop/wide tablet)
      const s2In = smoothstep(0.18, 0.32, p);
      const s2Out = smoothstep(0.42, 0.54, p);
      const s2Opacity = s2In * (1 - s2Out);
      if (stage2Ref.current) {
        const y = lerp(34, 0, s2In) + lerp(0, -28, s2Out);
        stage2Ref.current.style.opacity = `${s2Opacity}`;
        stage2Ref.current.style.transform = `translate3d(0, ${y}px, 0)`;
        stage2Ref.current.style.pointerEvents = s2Opacity > 0.25 ? 'auto' : 'none';
      }

      // Stage 3 copy (LEFT half on desktop/wide tablet)
      const s3In = smoothstep(0.46, 0.6, p);
      const s3Out = smoothstep(0.68, 0.8, p);
      const s3Opacity = s3In * (1 - s3Out);
      if (stage3Ref.current) {
        const y = lerp(34, 0, s3In) + lerp(0, -28, s3Out);
        stage3Ref.current.style.opacity = `${s3Opacity}`;
        stage3Ref.current.style.transform = `translate3d(0, ${y}px, 0)`;
        stage3Ref.current.style.pointerEvents = s3Opacity > 0.25 ? 'auto' : 'none';
      }

      // Stage 4 copy (centered below centered bowl)
      const s4In = smoothstep(0.72, 0.86, p);
      if (stage4Ref.current) {
        stage4Ref.current.style.opacity = `${s4In}`;
        stage4Ref.current.style.transform = `translate3d(0, ${lerp(36, 0, s4In)}px, 0)`;
        stage4Ref.current.style.pointerEvents = s4In > 0.25 ? 'auto' : 'none';
      }

      // 4-Stage Signature Dish (Nalli Nihari) Choreography
      // Transitions strictly keep the dish in its OPPOSITE half from the text panel!
      const t01 = smoothstep(0.12, 0.34, p); // Stage 1 -> Stage 2 (dish moves LEFT, text on RIGHT)
      const t12 = smoothstep(0.42, 0.62, p); // Stage 2 -> Stage 3 (dish moves RIGHT, text on LEFT)
      const t23 = smoothstep(0.68, 0.88, p); // Stage 3 -> Stage 4 (dish moves CENTER top, card BELOW)

      let dishX = 0;
      let dishY = 0;
      let dishScale = 1;
      let dishOpacity = 1;

      if (isDesktop) {
        // Compute strict left/right column center matching max-w-6xl two-column grid!
        const contentW = Math.min(vw - 112, 1152);
        const colCenterOffset = contentW * 0.265; // center of left or right column

        // Stage 1: subtle floating accent bottom-right -> Stage 2: STRICT LEFT -> Stage 3: STRICT RIGHT -> Stage 4: CENTER above card
        dishX = lerp(vw * 0.36, -colCenterOffset, t01);
        dishX = lerp(dishX, colCenterOffset, t12);
        dishX = lerp(dishX, 0, t23);

        dishY = lerp(vh * 0.22, vh * 0.04, t01);
        dishY = lerp(dishY, vh * 0.04, t12);
        dishY = lerp(dishY, -vh * 0.075, t23);

        dishScale = lerp(0.54, 0.96, t01);
        dishScale = lerp(dishScale, 1.02, t12);
        dishScale = lerp(dishScale, 0.72, t23);

        dishOpacity = lerp(0.28, 1, t01);
      } else if (isWideTablet) {
        // Tablet landscape/portrait wide: dish strictly left/right opposite the copy
        const colOffset = vw * 0.245;
        dishX = lerp(0, -colOffset, t01);
        dishX = lerp(dishX, colOffset, t12);
        dishX = lerp(dishX, 0, t23);

        dishY = lerp(vh * 0.24, vh * 0.04, t01);
        dishY = lerp(dishY, vh * 0.04, t12);
        dishY = lerp(dishY, -vh * 0.1, t23);

        dishScale = lerp(0.52, 0.88, t01);
        dishScale = lerp(dishScale, 0.92, t12);
        dishScale = lerp(dishScale, 0.72, t23);

        dishOpacity = lerp(0.22, 1, t01);
      } else {
        // Mobile portrait: dish sits cleanly ABOVE the text card (below docked top logo)
        dishX = 0;
        dishY = lerp(vh * 0.26, -vh * 0.115, t01);
        dishY = lerp(dishY, -vh * 0.11, t12);
        dishY = lerp(dishY, -vh * 0.14, t23);

        dishScale = lerp(0.45, 0.78, t01);
        dishScale = lerp(dishScale, 0.84, t12);
        dishScale = lerp(dishScale, 0.68, t23);

        dishOpacity = lerp(0.18, 1, t01);
      }

      const dishRotate = prefersReduced ? 0 : lerp(0, 180, p);

      if (dishWrapRef.current) {
        dishWrapRef.current.style.opacity = `${dishOpacity}`;
        dishWrapRef.current.style.transform = `translate3d(${dishX}px, ${dishY}px, 0) scale(${dishScale})`;
      }
      if (dishImgRef.current) {
        const innerZoom = (FEATURED_DISH.circleScale ?? 1.38) + lerp(0, 0.12, t12) - lerp(0, 0.08, t23);
        dishImgRef.current.style.transform = `rotate(${dishRotate}deg) scale(${innerZoom})`;
      }
      if (dishRingOuterRef.current) {
        dishRingOuterRef.current.style.transform = `rotate(${-dishRotate * 0.55}deg)`;
        dishRingOuterRef.current.style.opacity = `${lerp(0.25, 0.85, t01)}`;
      }
      if (dishRingInnerRef.current) {
        dishRingInnerRef.current.style.transform = `rotate(${dishRotate * 0.8}deg)`;
        dishRingInnerRef.current.style.opacity = `${lerp(0.2, 0.9, t12)}`;
      }
    };

    const tick = () => {
      if (prefersReduced) {
        currentP = targetP;
      } else {
        currentP += (targetP - currentP) * 0.11;
        if (Math.abs(targetP - currentP) < 0.0005) currentP = targetP;
      }
      applyTransforms(currentP);
      rafId = requestAnimationFrame(tick);
    };

    readScroll();
    currentP = targetP;
    applyTransforms(currentP);
    window.addEventListener('scroll', readScroll, { passive: true });
    window.addEventListener('resize', readScroll, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', readScroll);
      window.removeEventListener('resize', readScroll);
    };
  }, []);

  const jumpToStage = (stageIndex: number) => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const targets = [0, 0.34, 0.62, 0.94];
    const scrollable = Math.max(1, wrapper.offsetHeight - window.innerHeight);
    const y = wrapper.offsetTop + scrollable * targets[stageIndex];
    window.scrollTo({ top: y, behavior: 'smooth' });
  };

  return (
    <section
      id="top"
      ref={wrapperRef}
      className="relative w-full h-[340svh] bg-[#150507]"
      aria-label="The Nawaabs Hero & Nalli Nihari Scroll Experience"
    >
      {/* Sticky Full-Viewport Stage */}
      <div className="sticky top-0 h-[100svh] w-full flex flex-col justify-between overflow-hidden bg-[#150507]">
        {/* Background Grand Royal Interior Photography */}
        <img
          ref={bgImgRef}
          src={RESTAURANT_INFO.heroImage}
          alt="The Nawaabs Agra royal maroon and gold dining hall with chandeliers"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center will-change-transform"
        />

        {/* Measured Deep Maroon Editorial Scrims */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(21,5,7,0.84) 0%, rgba(36,8,12,0.72) 45%, rgba(26,6,9,0.9) 82%, #1B070A 100%)',
          }}
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 68% 58% at 50% 46%, rgba(89,18,28,0.22) 0%, rgba(16,4,6,0.78) 100%)',
          }}
        />

        {/* Subtle Mughlai Corner Gold Frames */}
        <div className="pointer-events-none absolute inset-3 sm:inset-6 md:inset-9 border border-[#D4AF37]/20" />
        <div className="pointer-events-none absolute inset-[18px] sm:inset-[30px] md:inset-[42px] border border-[#D4AF37]/10" />

        {/* SMOOTH SCROLL-GLIDING LOGO CREST (Glides from Hero Center up to Top-Center!) */}
        <div
          ref={logoGlideRef}
          className="absolute top-0 left-1/2 z-30 origin-top will-change-transform pointer-events-auto cursor-pointer"
          onClick={() => jumpToStage(0)}
          title="Back to top"
        >
          <div className="inline-flex items-center justify-center px-6 sm:px-9 py-3 sm:py-3.5 rounded-sm bg-[#FDF6E7]/96 border border-[#D4AF37]/75 shadow-[0_18px_46px_rgba(0,0,0,0.48)]">
            <img
              src={RESTAURANT_INFO.logoUrl}
              alt="The Nawaabs — Full of Tradition"
              referrerPolicy="no-referrer"
              className="h-14 sm:h-16 md:h-20 w-auto object-contain"
            />
          </div>
        </div>

        {/* SCROLL-DRIVEN SIGNATURE DISH ACTOR (NALLI NIHARI) */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-[4]">
          <div
            ref={dishWrapRef}
            className="relative w-[240px] h-[240px] sm:w-[270px] sm:h-[270px] md:w-[300px] md:h-[300px] lg:w-[min(30vw,370px)] lg:h-[min(30vw,370px)] will-change-transform"
          >
            {/* Ambient warm saffron radial glow behind bowl */}
            <div
              className="absolute -inset-10 sm:-inset-12 rounded-full opacity-55"
              style={{
                background:
                  'radial-gradient(circle, rgba(212,175,55,0.34) 0%, rgba(145,56,18,0.18) 42%, transparent 70%)',
              }}
            />

            {/* Orbiting Outer Engraved Gold Ring */}
            <div
              ref={dishRingOuterRef}
              className="absolute -inset-4 sm:-inset-6 rounded-full border border-dashed border-[#D4AF37]/50 will-change-transform"
            />
            {/* Orbiting Inner Gold Arc Ring */}
            <div
              ref={dishRingInnerRef}
              className="absolute -inset-2 sm:-inset-3 rounded-full border border-[#F6E29C]/40 will-change-transform"
              style={{
                borderTopColor: 'transparent',
                borderBottomColor: 'rgba(246,226,156,0.65)',
              }}
            />

            {/* Circular Gold-Rimmed Nalli Nihari Bowl */}
            <div className="w-full h-full rounded-full overflow-hidden ring-2 ring-[#E5C358]/70 shadow-[0_28px_70px_rgba(0,0,0,0.65)] bg-[#1A0709]">
              <img
                ref={dishImgRef}
                src={FEATURED_DISH.image}
                alt="Nalli Nihari — Signature Slow-Cooked Royal Mutton Curry"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover will-change-transform"
              />
            </div>
          </div>
        </div>

        {/* STAGE 1 — Center Royal Showcase (space reserved above for gliding logo) */}
        <div
          ref={stage1Ref}
          className="relative z-10 max-w-4xl mx-auto px-6 text-center flex flex-col items-center my-auto pt-[205px] sm:pt-[220px] md:pt-[250px] pb-4 will-change-transform"
        >
          <p className="reveal-up font-royal italic text-xl sm:text-2xl md:text-[28px] text-[#F4DA8C] tracking-wide mb-2.5">
            {RESTAURANT_INFO.tagline}
          </p>

          <h1 className="reveal-up font-royal text-[clamp(2.1rem,5vw,4.35rem)] leading-[1.06] font-semibold text-[#FCF7EC] max-w-3xl [text-wrap:balance] mb-4">
            Royal Awadhi &amp; Mughlai Dining in Agra
          </h1>

          <p className="reveal-up text-sm sm:text-base md:text-[17px] text-[#F4E8D2]/85 max-w-xl leading-relaxed mb-7">
            Dum pukht traditions slow-simmered in pure ghee, aromatic spices, and heirloom Lucknowi recipes crafted under the direction of{' '}
            <span className="text-[#F6E29C] font-medium">{RESTAURANT_INFO.chefName}</span>.
          </p>

          <div className="reveal-up flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
            <button
              type="button"
              onClick={onReserveClick}
              className="w-full sm:w-auto px-8 py-3.5 bg-[#D4AF37] hover:bg-[#E5C358] text-[#1A0709] text-sm font-semibold tracking-wider uppercase rounded-sm transition-colors shadow-[0_12px_32px_rgba(212,175,55,0.25)] cursor-pointer whitespace-nowrap"
            >
              Reserve a Table
            </button>
            <button
              type="button"
              onClick={() => jumpToStage(1)}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#F6E29C] hover:text-white border-b border-[#D4AF37]/50 hover:border-[#F6E29C] pb-1 transition-colors whitespace-nowrap cursor-pointer"
            >
              Scroll to Unveil Nalli Nihari
              <ArrowDown className="w-4 h-4 animate-bounce" />
            </button>
          </div>
        </div>

        {/* STAGE 2 — Strict Split Grid: Dish LEFT · Text RIGHT (ZERO OVERLAP!) */}
        <div
          ref={stage2Ref}
          className="absolute inset-0 z-10 flex items-end md:items-center justify-center px-5 sm:px-8 lg:px-14 pt-28 pb-16 md:py-0 pointer-events-none opacity-0 will-change-transform"
        >
          <div className="w-full max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 lg:gap-14 items-center">
            {/* Empty spacer column strictly reserved for the rotating Nalli Nihari bowl on the LEFT */}
            <div className="hidden md:block" aria-hidden="true" />

            {/* Editorial Copy strictly inside RIGHT column */}
            <div className="w-full max-w-md md:max-w-lg mx-auto md:mx-0 md:pl-4 text-center md:text-left bg-[#160507]/85 md:bg-[#160507]/45 backdrop-blur-sm p-5 sm:p-6 md:p-7 border border-[#D4AF37]/25">
              <p className="text-xs tracking-[0.26em] uppercase text-[#E5C358] font-semibold mb-2.5">
                Chapter 02 · Nalli Nihari
              </p>
              <h2 className="font-royal text-[clamp(1.7rem,3.4vw,3rem)] leading-[1.08] font-semibold text-[#FCF7EC] mb-3.5 [text-wrap:balance]">
                Nahar — The Dawn Feast of Emperors
              </h2>
              <p className="text-sm sm:text-[15px] text-[#F4E8D2]/88 leading-relaxed mb-4">
                Originating from the Arabic word <em className="font-royal text-lg text-[#F6E29C] not-italic">&apos;Nahar&apos;</em> meaning day, Nalli Nihari was once served to Mughal Nawabs at sunrise after morning prayers — slow-braised overnight until the marrow melts effortlessly into the velvety gravy.
              </p>
              <p className="text-xs text-[#E5C358]/85 tracking-wide">
                Signature Heritage · Slow-Cooked Mutton Curry · Lucknowi Tradition
              </p>
            </div>
          </div>
        </div>

        {/* STAGE 3 — Strict Split Grid: Text LEFT · Dish RIGHT (ZERO OVERLAP!) */}
        <div
          ref={stage3Ref}
          className="absolute inset-0 z-10 flex items-end md:items-center justify-center px-5 sm:px-8 lg:px-14 pt-28 pb-16 md:py-0 pointer-events-none opacity-0 will-change-transform"
        >
          <div className="w-full max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 lg:gap-14 items-center">
            {/* Editorial Copy strictly inside LEFT column */}
            <div className="w-full max-w-md md:max-w-lg mx-auto md:mx-0 md:pr-4 text-center md:text-left bg-[#160507]/85 md:bg-[#160507]/45 backdrop-blur-sm p-5 sm:p-6 md:p-7 border border-[#D4AF37]/25">
              <p className="text-xs tracking-[0.26em] uppercase text-[#E5C358] font-semibold mb-2.5">
                Chapter 03 · Culinary Craft
              </p>
              <h2 className="font-royal text-[clamp(1.7rem,3.4vw,3rem)] leading-[1.08] font-semibold text-[#FCF7EC] mb-3.5 [text-wrap:balance]">
                Two Generous Shanks, Saffron Ghee &amp; Ginger
              </h2>
              <p className="text-sm sm:text-[15px] text-[#F4E8D2]/88 leading-relaxed mb-5">
                Simmered patiently in sealed copper handis with whole royal spices, fragrant roghan oil sheen, crisp ginger juliennes, and fresh green coriander — finished right before it reaches your marble table.
              </p>
              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#D4AF37]/25 text-left">
                <div>
                  <p className="font-royal text-2xl sm:text-3xl font-semibold text-[#E5C358] tabular-nums">2</p>
                  <p className="text-[11px] sm:text-xs text-[#F2E5CF]/75">Big Nalli Pieces</p>
                </div>
                <div>
                  <p className="font-royal text-2xl sm:text-3xl font-semibold text-[#E5C358] tabular-nums">8+ hrs</p>
                  <p className="text-[11px] sm:text-xs text-[#F2E5CF]/75">Slow Dum Simmer</p>
                </div>
                <div>
                  <p className="font-royal text-2xl sm:text-3xl font-semibold text-[#E5C358] tabular-nums">Pure</p>
                  <p className="text-[11px] sm:text-xs text-[#F2E5CF]/75">Saffron &amp; Ghee</p>
                </div>
              </div>
            </div>

            {/* Empty spacer column strictly reserved for the rotating Nalli Nihari bowl on the RIGHT */}
            <div className="hidden md:block" aria-hidden="true" />
          </div>
        </div>

        {/* STAGE 4 — Served Royal Finale (Card Centered BELOW Centered Dish) */}
        <div
          ref={stage4Ref}
          className="absolute inset-0 z-10 flex items-end justify-center px-5 sm:px-6 pb-12 sm:pb-14 pointer-events-none opacity-0 will-change-transform"
        >
          <div className="max-w-xl w-full text-center bg-[#180609]/88 backdrop-blur-md border border-[#D4AF37]/40 px-6 sm:px-8 py-5 sm:py-6 shadow-[0_24px_60px_rgba(0,0,0,0.55)]">
            <p className="text-xs tracking-[0.26em] uppercase text-[#E5C358] font-semibold mb-1.5">
              Chapter 04 · Ready to Savour
            </p>
            <h2 className="font-royal text-3xl sm:text-4xl font-semibold text-[#FCF7EC] mb-1.5">
              Nalli Nihari · <span className="text-[#E5C358] tabular-nums">₹499.00</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#F2E5CF]/82 mb-5">
              Served piping hot with 2 big nalli shanks. Best paired with our flaky Ulta Tawa Paratha or Roomali Roti.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={() =>
                  onAddToCart?.({
                    id: FEATURED_DISH.id,
                    name: FEATURED_DISH.name,
                    variant: FEATURED_DISH.portion,
                    price: FEATURED_DISH.price,
                    diet: FEATURED_DISH.diet,
                  })
                }
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#D4AF37] hover:bg-[#E5C358] text-[#1A0709] text-xs font-semibold tracking-wider uppercase rounded-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                <ShoppingBag className="w-4 h-4" />
                Add to Order · ₹499
              </button>
              <a
                href="#chef"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 border border-[#D4AF37]/60 text-[#F6E29C] hover:bg-[#D4AF37]/15 text-xs font-semibold tracking-wider uppercase rounded-sm transition-colors whitespace-nowrap"
              >
                Meet Chef Naved Patel
                <ArrowDown className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>

        {/* Interactive 4-Stage Progress Rail (Desktop Right Edge) */}
        <nav
          aria-label="Story stages"
          className="hidden lg:flex flex-col items-end gap-4 absolute right-6 top-1/2 -translate-y-1/2 z-20"
        >
          <div className="relative h-40 w-px bg-[#D4AF37]/25 mr-[5px]">
            <div
              ref={progressLineRef}
              className="absolute top-0 left-0 w-full h-full bg-[#E5C358] origin-top will-change-transform"
              style={{ transform: 'scaleY(0)' }}
            />
          </div>
          {STAGES.map((stage) => {
            const active = activeStage === stage.id;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => jumpToStage(stage.id)}
                className="group flex items-center gap-2.5 text-right cursor-pointer"
                aria-label={`Jump to stage ${stage.code}: ${stage.label}`}
              >
                <span
                  className={`text-[11px] tracking-wider uppercase transition-opacity ${
                    active ? 'opacity-100 text-[#F6E29C] font-semibold' : 'opacity-0 group-hover:opacity-80 text-[#F2E5CF]/70'
                  }`}
                >
                  {stage.label}
                </span>
                <span
                  className={`w-2.5 h-2.5 rounded-full border transition-all ${
                    active
                      ? 'bg-[#E5C358] border-[#F6E29C] scale-125'
                      : 'bg-transparent border-[#D4AF37]/60 hover:border-[#F6E29C]'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Compact Mobile Stage Dots */}
        <div className="flex lg:hidden items-center justify-center gap-2 absolute bottom-3 left-1/2 -translate-x-1/2 z-20">
          {STAGES.map((stage) => (
            <button
              key={stage.id}
              type="button"
              onClick={() => jumpToStage(stage.id)}
              aria-label={`Stage ${stage.code}`}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                activeStage === stage.id ? 'w-7 bg-[#E5C358]' : 'w-2 bg-[#D4AF37]/40'
              }`}
            />
          ))}
        </div>

        {/* Bottom Clean Unboxed Key Facts Strip (Visible on Stage 1) */}
        <div
          ref={bottomBarRef}
          className="relative z-10 max-w-5xl w-full mx-auto px-6 pb-8 md:pb-11 pt-3 will-change-transform transition-opacity"
        >
          <div className="border-t border-[#D4AF37]/25 pt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs sm:text-sm text-[#F4E8D2]/85 tabular-nums">
            <span className="inline-flex items-center gap-1.5 text-[#F6E29C] font-medium">
              <Star className="w-3.5 h-3.5 fill-[#D4AF37] text-[#D4AF37]" />
              {RESTAURANT_INFO.rating} ({RESTAURANT_INFO.totalGoogleReviews.toLocaleString()} reviews)
            </span>
            <span aria-hidden="true" className="text-[#D4AF37]/50">·</span>
            <span>Tajganj, Fatehabad Rd, Agra</span>
            <span aria-hidden="true" className="text-[#D4AF37]/50">·</span>
            <span>{RESTAURANT_INFO.hours}</span>
            <span aria-hidden="true" className="text-[#D4AF37]/50">·</span>
            <span>{RESTAURANT_INFO.priceRange}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
