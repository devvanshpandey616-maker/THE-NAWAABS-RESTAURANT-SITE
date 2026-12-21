import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronRight,
  List,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { FULL_MENU, MENU_CATEGORIES } from '../data/restaurantData';
import type { CartItem, DietType, MenuItem } from '../types';

interface MenuSectionProps {
  menuItems?: MenuItem[];
  cart: CartItem[];
  onAddToCart: (item: {
    id: string;
    name: string;
    variant: string;
    price: number;
    diet: DietType;
  }) => void;
  onUpdateQty: (key: string, delta: number) => void;
  cartCount: number;
  onOpenCart: () => void;
}

const DIET_FILTERS: Array<{ key: 'all' | DietType; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'veg', label: 'Veg' },
  { key: 'non-veg', label: 'Non-Veg' },
  { key: 'egg', label: 'Egg' },
];

interface CourseGroup {
  id: string;
  roman: string;
  title: string;
  urduTitle: string;
  subtitle: string;
  categories: string[];
}

const COURSE_GROUPS: CourseGroup[] = [
  {
    id: 'beginnings',
    roman: 'I',
    title: 'Aghaz-e-Dastarkhwan',
    urduTitle: 'Royal Beginnings',
    subtitle: 'Hand-rolled roomali wraps & slow-simmered shorbas',
    categories: ['Rolls', 'Soup'],
  },
  {
    id: 'starters',
    roman: 'II',
    title: 'Tandoor & Shahi Kebabs',
    urduTitle: 'Starters & Charcoal Grills',
    subtitle: 'Smoky clay-oven platters, galoutis & crisp Asian plates',
    categories: [
      'Veg Tikka & Kebabs',
      'Veg Asian Starters',
      'Nawaabs Special Tandoori',
      'Special Tangdi',
      'Non Veg Tikka & Kebabs',
      'Asian Non Veg Starters',
    ],
  },
  {
    id: 'mains',
    roman: 'III',
    title: 'Dawat-e-Khas',
    urduTitle: 'Main Course & Tawa',
    subtitle: 'Royal curries, Awadhi salans, sizzling tawa & wok gravies',
    categories: ['Veg Indian Curry', 'Non Veg Salan', 'Tawa', 'Asian Main Course'],
  },
  {
    id: 'rice-wok',
    roman: 'IV',
    title: 'Khushboo-e-Basmati',
    urduTitle: 'Biryani, Rice & Wok',
    subtitle: 'Sealed dum biryanis, fragrant basmati & wok-tossed noodles',
    categories: ['Biryani', 'Rice', 'Noodles', 'Chinese Rice'],
  },
  {
    id: 'accompaniments',
    roman: 'V',
    title: 'Naan, Dal & Lavazmat',
    urduTitle: 'Breads, Lentils & Sides',
    subtitle: 'Slow-cooked black dal, ulta tawa breads & chilled raitas',
    categories: ['Dal', 'Breads', 'Sides'],
  },
  {
    id: 'finale',
    roman: 'VI',
    title: 'Mithas & Sharbat',
    urduTitle: 'Desserts & Royal Coolers',
    subtitle: 'Saffron shahi tukda, kulfi & chilled house beverages',
    categories: ['Dessert', 'Beverages'],
  },
];

const CATEGORY_META: Record<string, { roman: string; note: string; accentImage?: string }> = {
  Rolls: { roman: 'I', note: 'Wrapped warm in soft roomali or flaky paratha' },
  Soup: { roman: 'II', note: 'Almond shorbas, paya broth & spiced clear bowls' },
  'Veg Tikka & Kebabs': {
    roman: 'III',
    note: 'Tandoor-charred paneer, chaap & melt-in-mouth galouti',
    accentImage: '/src/assets/images/dish_mushroom_galouti_1797624346392.jpg',
  },
  'Veg Asian Starters': { roman: 'IV', note: 'Crisp lotus stem, paneer chilli & basil tosses' },
  'Nawaabs Special Tandoori': {
    roman: 'V',
    note: 'Clay-oven roasted chicken in signature marinades',
    accentImage: '/src/assets/images/dish_charcoal_tangdi_1797624344301.jpg',
  },
  'Special Tangdi': { roman: 'VI', note: '4-piece marinated drumsticks finished over charcoal' },
  'Non Veg Tikka & Kebabs': {
    roman: 'VII',
    note: 'Lucknowi tundey, seekh & tandoori coastal platters',
    accentImage: '/src/assets/images/dish_mutton_tundey_1797624347460.jpg',
  },
  'Asian Non Veg Starters': { roman: 'VIII', note: 'Drums of heaven, XO prawns & Thai basil fish' },
  'Veg Indian Curry': { roman: 'IX', note: 'Nawaabi paneer, koftas & saffron cashew gravies' },
  'Non Veg Salan': {
    roman: 'X',
    note: 'Murgh mussallam, korma, changezi & royal nalli nihari',
    accentImage: '/src/assets/images/dish_nalli_nihari_1797624344743.jpg',
  },
  Tawa: { roman: 'XI', note: 'Ghee-finished griddle specials & bold masala kheemas' },
  'Asian Main Course': {
    roman: 'XII',
    note: 'Coconut Thai curries & house wok sauces',
    accentImage: '/assets/aistudio/WhatsApp_Image_2026-12-19_at_1.22.30_AM_a935b92c.jpeg',
  },
  Noodles: { roman: 'XIII', note: 'Wok-seared hakka, burnt garlic & pan-fried bowls' },
  'Chinese Rice': { roman: 'XIV', note: 'Clay-pot rice, Thai basil & fiery schezwan tosses' },
  Biryani: {
    roman: 'XV',
    note: 'Slow-dum saffron layers sealed with kewra & whole spice',
    accentImage: '/src/assets/images/dish_awadhi_biryani_1797624345920.jpg',
  },
  Rice: {
    roman: 'XVI',
    note: 'Steamed basmati, zeera tempering & wholesome khichdi',
    accentImage: '/assets/aistudio/WhatsApp_Image_2026-12-19_at_1.22.31_AM__2__749f3c6c.jpeg',
  },
  Dal: { roman: 'XVII', note: 'Tadka, overnight dal makhani & hearty dal ghosht' },
  Breads: { roman: 'XVIII', note: 'Roomali, ulta tawa paratha & blistered garlic naan' },
  Sides: { roman: 'XIX', note: 'Crisp papad, garden greens & chilled raitas' },
  Dessert: { roman: 'XX', note: 'Shahi tukda, firni, gulab jamun & house kulfi' },
  Beverages: { roman: 'XXI', note: 'Royal thandai, lassi, mocktails & chilled coolers' },
};

function CornerFiligree({ position }: { position: 'tl' | 'tr' | 'bl' | 'br' }) {
  const rotate =
    position === 'tl'
      ? ''
      : position === 'tr'
      ? 'scale-x-[-1]'
      : position === 'bl'
      ? 'scale-y-[-1]'
      : 'scale-[-1]';
  const pos =
    position === 'tl'
      ? 'top-2.5 left-2.5'
      : position === 'tr'
      ? 'top-2.5 right-2.5'
      : position === 'bl'
      ? 'bottom-2.5 left-2.5'
      : 'bottom-2.5 right-2.5';

  return (
    <svg
      viewBox="0 0 44 44"
      aria-hidden="true"
      className={`pointer-events-none absolute ${pos} ${rotate} w-8 h-8 sm:w-10 sm:h-10 text-[#B08B22]/75`}
    >
      <path d="M2 2 H28 M2 2 V28" stroke="currentColor" strokeWidth="1.4" fill="none" />
      <path d="M6 6 H20 M6 6 V20" stroke="currentColor" strokeWidth="0.9" fill="none" opacity="0.7" />
      <path d="M2 2 C10 2 14 6 14 14 C6 14 2 10 2 2 Z" fill="currentColor" opacity="0.18" />
      <circle cx="14" cy="14" r="1.8" fill="currentColor" />
      <circle cx="28" cy="2" r="1.3" fill="currentColor" />
      <circle cx="2" cy="28" r="1.3" fill="currentColor" />
    </svg>
  );
}

export default function MenuSection({
  menuItems,
  cart,
  onAddToCart,
  onUpdateQty,
  cartCount,
  onOpenCart,
}: MenuSectionProps) {
  const activeMenuSource = menuItems && menuItems.length > 0 ? menuItems : FULL_MENU;
  const [viewMode, setViewMode] = useState<'contents' | 'chapter' | 'scrollbook'>('contents');
  const [activeCategory, setActiveCategory] = useState<string>('Soup');
  const [scrollSpyCategory, setScrollSpyCategory] = useState<string>(MENU_CATEGORIES[0]);
  const [dietFilter, setDietFilter] = useState<'all' | DietType>('all');
  const [query, setQuery] = useState('');
  const [selectedVariants, setSelectedVariants] = useState<Record<string, number>>({});
  const [scrollProgress, setScrollProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const sectionRef = useRef<HTMLElement | null>(null);
  const folioTopRef = useRef<HTMLDivElement | null>(null);
  const chapterRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Respect prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // Scroll-driven ribbon progress + subtle parallax & scroll-spy for full scroll book
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(1, el.offsetHeight - window.innerHeight * 0.55);
      const passed = Math.min(Math.max(-rect.top + window.innerHeight * 0.2, 0), total);
      setScrollProgress(passed / total);

      // Update active scroll-spy chapter in Full Scroll Book mode
      if (viewMode === 'scrollbook') {
        const threshold = window.innerHeight * 0.34;
        let current = MENU_CATEGORIES[0];
        for (const cat of MENU_CATEGORIES) {
          const node = chapterRefs.current[cat];
          if (node) {
            const top = node.getBoundingClientRect().top;
            if (top <= threshold) current = cat;
          }
        }
        setScrollSpyCategory(current);
      }
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [viewMode]);

  // Quick lookup for quantities currently in the bag
  const cartQtyByKey = useMemo(() => {
    const map: Record<string, number> = {};
    for (const c of cart) {
      map[c.key] = c.quantity;
    }
    return map;
  }, [cart]);

  const cartTotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  // Count how many items in each category are already in the guest's order bag
  const bagCountByCategory = useMemo(() => {
    const catById: Record<string, string> = {};
    for (const m of activeMenuSource) catById[m.id] = m.category;
    const counts: Record<string, number> = {};
    for (const c of cart) {
      const cat = catById[c.id];
      if (cat) counts[cat] = (counts[cat] || 0) + c.quantity;
    }
    return counts;
  }, [cart, activeMenuSource]);

  const isSearching = query.trim().length > 0;

  // Filtered full menu (by diet + optional search query)
  const dietFilteredMenu = useMemo(() => {
    return activeMenuSource.filter((item) => dietFilter === 'all' || item.diet === dietFilter);
  }, [dietFilter, activeMenuSource]);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return dietFilteredMenu.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    );
  }, [dietFilteredMenu, query]);

  const categoryStats = useMemo(() => {
    const stats: Record<string, { count: number; minPrice: number | null; items: MenuItem[] }> = {};
    for (const cat of MENU_CATEGORIES) {
      const items = dietFilteredMenu.filter((i) => i.category === cat);
      let minPrice: number | null = null;
      for (const item of items) {
        if (!item.isMrp) {
          for (const opt of item.options) {
            if (minPrice === null || opt.price < minPrice) minPrice = opt.price;
          }
        }
      }
      stats[cat] = { count: items.length, minPrice, items };
    }
    return stats;
  }, [dietFilteredMenu]);

  const groupedSearchResults = useMemo(() => {
    const groups: Array<{ category: string; items: MenuItem[] }> = [];
    const seen = new Set<string>();
    for (const item of searchResults) {
      if (!seen.has(item.category)) {
        seen.add(item.category);
        groups.push({ category: item.category, items: [] });
      }
      groups.find((g) => g.category === item.category)?.items.push(item);
    }
    return groups;
  }, [searchResults]);

  const handleVariantChange = (itemId: string, optionIdx: number) => {
    setSelectedVariants((prev) => ({ ...prev, [itemId]: optionIdx }));
  };

  const scrollFolioIntoView = () => {
    if (!folioTopRef.current) return;
    const rect = folioTopRef.current.getBoundingClientRect();
    const offset = rect.top + window.scrollY - 82;
    window.scrollTo({ top: Math.max(0, offset), behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const openChapter = (category: string) => {
    setQuery('');
    setActiveCategory(category);
    setViewMode('chapter');
    scrollFolioIntoView();
  };

  const jumpToScrollBookCategory = (category: string) => {
    setScrollSpyCategory(category);
    const target = chapterRefs.current[category];
    if (target) {
      const y = target.getBoundingClientRect().top + window.scrollY - 104;
      window.scrollTo({ top: Math.max(0, y), behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  const activeCategoryIndex = MENU_CATEGORIES.indexOf(activeCategory);
  const prevCategory =
    activeCategoryIndex > 0 ? MENU_CATEGORIES[activeCategoryIndex - 1] : null;
  const nextCategory =
    activeCategoryIndex >= 0 && activeCategoryIndex < MENU_CATEGORIES.length - 1
      ? MENU_CATEGORIES[activeCategoryIndex + 1]
      : null;

  const activeItems = categoryStats[activeCategory]?.items ?? [];
  const activeMeta = CATEGORY_META[activeCategory];

  const renderDishCard = (item: MenuItem) => {
    const chosenIdx = selectedVariants[item.id] ?? 0;
    const chosenOption = item.options[chosenIdx] ?? item.options[0];
    const cartKey = chosenOption ? `${item.id}::${chosenOption.label}` : '';
    const qtyInCart = cartKey ? cartQtyByKey[cartKey] ?? 0 : 0;

    const dietBorder =
      item.diet === 'veg'
        ? 'border-emerald-700'
        : item.diet === 'egg'
        ? 'border-amber-700'
        : 'border-red-800';
    const dietDot =
      item.diet === 'veg'
        ? 'bg-emerald-700'
        : item.diet === 'egg'
        ? 'bg-amber-700'
        : 'bg-red-800';

    return (
      <article
        key={item.id}
        className={`group flex flex-col justify-between gap-3.5 p-4 sm:p-5 rounded-sm border transition-all duration-200 ${
          qtyInCart > 0
            ? 'bg-[#FFFDF7] border-[#B08B22]/70 shadow-[0_6px_18px_rgba(74,16,24,0.08)]'
            : 'bg-white/65 border-[#4A1018]/14 hover:bg-white/95 hover:border-[#B08B22]/55'
        }`}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <span
                title={
                  item.diet === 'veg'
                    ? 'Vegetarian'
                    : item.diet === 'egg'
                    ? 'Contains Egg'
                    : 'Non-Vegetarian'
                }
                className={`w-3.5 h-3.5 border ${dietBorder} inline-flex items-center justify-center shrink-0`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${dietDot}`} />
              </span>
              <h4 className="font-royal text-[20px] sm:text-[21px] font-bold text-[#340C12] leading-tight">
                {item.name}
              </h4>
              {item.isSignature && (
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8B6B15]">
                  <Sparkles className="w-3 h-3" />
                  Signature
                </span>
              )}
            </div>
            <p className="text-[13px] sm:text-sm text-[#4B262B]/80 leading-relaxed">
              {item.description}
            </p>
          </div>

          <div className="text-right shrink-0 pl-2">
            <p className="font-royal text-2xl font-bold text-[#4A1018] tabular-nums leading-none whitespace-nowrap">
              {item.isMrp ? 'MRP' : chosenOption ? `₹${chosenOption.price}` : item.priceText}
            </p>
            {item.options.length > 1 && chosenOption && !item.isMrp && (
              <p className="text-[10px] uppercase tracking-[0.14em] text-[#8B6B15] font-semibold mt-1">
                {chosenOption.label}
              </p>
            )}
          </div>
        </div>

        {/* Variant Selection + Direct Order Controls */}
        {!item.isMrp && item.options.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-[#4A1018]/10">
            <div className="flex flex-wrap items-center gap-1.5">
              {item.options.length > 1 &&
                item.options.map((opt, idx) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => handleVariantChange(item.id, idx)}
                    className={`px-2.5 py-1 text-[11px] font-semibold rounded-sm border transition-colors cursor-pointer tabular-nums ${
                      chosenIdx === idx
                        ? 'bg-[#4A1018] text-[#FAF2E3] border-[#4A1018]'
                        : 'bg-[#FAF2E3]/70 text-[#4A1018]/85 border-[#4A1018]/22 hover:border-[#B08B22]'
                    }`}
                  >
                    {opt.label} · ₹{opt.price}
                  </button>
                ))}
            </div>

            {item.available === false ? (
              <span className="inline-flex items-center px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] bg-[#4A1018]/10 text-[#6E1B26] border border-[#4A1018]/20 rounded-sm ml-auto">
                Sold Out
              </span>
            ) : qtyInCart > 0 ? (
              <div className="inline-flex items-center border border-[#4A1018] bg-[#4A1018] text-[#FAF2E3] rounded-sm ml-auto overflow-hidden">
                <button
                  type="button"
                  onClick={() => onUpdateQty(cartKey, -1)}
                  aria-label={`Remove one ${item.name}`}
                  className="px-2.5 py-1.5 hover:bg-[#611722] transition-colors cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-3 text-xs font-bold tabular-nums min-w-[2rem] text-center">
                  {qtyInCart}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onAddToCart({
                      id: item.id,
                      name: item.name,
                      variant: chosenOption.label,
                      price: chosenOption.price,
                      diet: item.diet,
                    })
                  }
                  aria-label={`Add another ${item.name}`}
                  className="px-2.5 py-1.5 hover:bg-[#611722] transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() =>
                  onAddToCart({
                    id: item.id,
                    name: item.name,
                    variant: chosenOption.label,
                    price: chosenOption.price,
                    diet: item.diet,
                  })
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] bg-[#4A1018] text-[#F7E8C2] hover:bg-[#631B25] rounded-sm transition-colors cursor-pointer whitespace-nowrap ml-auto"
              >
                <Plus className="w-3.5 h-3.5" />
                Order
              </button>
            )}
          </div>
        )}
      </article>
    );
  };

  const renderCategoryHeadingEntry = (cat: string) => {
    const meta = CATEGORY_META[cat] ?? { roman: '·', note: 'Curated house dishes' };
    const stat = categoryStats[cat] ?? { count: 0, minPrice: null };
    const bagQty = bagCountByCategory[cat] ?? 0;
    const disabled = stat.count === 0;

    return (
      <button
        key={cat}
        type="button"
        disabled={disabled}
        onClick={() => openChapter(cat)}
        className={`group w-full text-left flex items-center gap-3 sm:gap-4 py-3.5 px-3 sm:px-4 rounded-sm border transition-all duration-250 ${
          disabled
            ? 'opacity-40 cursor-not-allowed border-transparent'
            : 'cursor-pointer border-transparent hover:border-[#B08B22]/55 hover:bg-white/80 hover:shadow-[0_4px_16px_rgba(74,16,24,0.06)]'
        }`}
      >
        {/* Roman Numeral Chapter Stamp */}
        <span className="w-9 h-9 shrink-0 inline-flex items-center justify-center rounded-sm border border-[#B08B22]/55 bg-[#F4E8CE]/80 font-royal text-sm font-bold text-[#6E1B26] group-hover:bg-[#4A1018] group-hover:text-[#F6E29C] group-hover:border-[#4A1018] transition-colors">
          {meta.roman}
        </span>

        {/* Category Title + Subtle Dotted Leader */}
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2.5">
            <span className="font-royal text-xl sm:text-[23px] font-bold text-[#340C12] group-hover:text-[#6E1B26] transition-colors truncate">
              {cat}
            </span>
            <span
              aria-hidden="true"
              className="hidden sm:block flex-1 border-b border-dotted border-[#8B6B15]/45 min-w-[1.5rem] translate-y-[-4px]"
            />
            <span className="hidden sm:inline text-xs font-semibold text-[#6E4822] tabular-nums shrink-0">
              {stat.count} {stat.count === 1 ? 'dish' : 'dishes'}
            </span>
          </div>
          <div className="flex items-center gap-2 mt-0.5 flex-wrap">
            <p className="text-xs text-[#5B2D33]/75 truncate">{meta.note}</p>
            <span className="sm:hidden text-[11px] font-semibold text-[#6E4822] tabular-nums">
              · {stat.count} {stat.count === 1 ? 'dish' : 'dishes'}
            </span>
            {bagQty > 0 && (
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#F7E8C2] bg-[#4A1018] px-1.5 py-0.5 rounded-sm tabular-nums shrink-0">
                {bagQty} in bag
              </span>
            )}
          </div>
        </div>

        {/* Price Preview & Open Arrow */}
        <div className="flex items-center gap-2 shrink-0 text-right">
          {stat.minPrice !== null && (
            <div className="hidden md:block">
              <span className="block text-[9px] uppercase tracking-[0.18em] text-[#8B6B15] font-semibold">
                from
              </span>
              <span className="font-royal text-lg font-bold text-[#4A1018] tabular-nums leading-none">
                ₹{stat.minPrice}
              </span>
            </div>
          )}
          <span className="w-7 h-7 rounded-sm inline-flex items-center justify-center text-[#8B6B15] group-hover:text-[#4A1018] group-hover:translate-x-0.5 transition-transform">
            <ChevronRight className="w-4 h-4" />
          </span>
        </div>
      </button>
    );
  };

  return (
    <section
      id="menu"
      ref={sectionRef}
      className="relative bg-[#1B070A] mughal-jaali py-16 md:py-24 border-t border-[#D4AF37]/30 overflow-x-clip"
    >
      {/* Subtle Ambient Gold Radial Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[460px] bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.16),transparent_68%)]"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
        {/* Scroll-Driven Virtual Menu Masthead */}
        <div
          className="text-center mb-10 md:mb-12 transition-transform duration-300 ease-out"
          style={
            reducedMotion
              ? undefined
              : { transform: `translate3d(0, ${(0.5 - scrollProgress) * 14}px, 0)` }
          }
        >
          <div className="inline-flex items-center gap-3 text-[11px] tracking-[0.26em] uppercase text-[#E5C358] font-semibold mb-3">
            <span className="h-px w-8 bg-[#D4AF37]/70" />
            <span>Virtual Scroll-Driven Menu Card</span>
            <span className="h-px w-8 bg-[#D4AF37]/70" />
          </div>
          <h2 className="font-royal text-[clamp(2.4rem,4.8vw,4rem)] font-bold text-[#FBF3E4] leading-[1.04] tracking-wide">
            Dastarkhwan-e-Awadh
          </h2>
          <p className="text-sm sm:text-base text-[#F1DFC0]/80 mt-2.5 max-w-2xl mx-auto leading-relaxed">
            Explore our royal Table of Contents below. Click any chapter heading — such as{' '}
            <button
              type="button"
              onClick={() => openChapter('Soup')}
              className="text-[#F6E29C] underline decoration-[#D4AF37]/60 underline-offset-4 hover:text-white cursor-pointer"
            >
              Soup
            </button>
            ,{' '}
            <button
              type="button"
              onClick={() => openChapter('Biryani')}
              className="text-[#F6E29C] underline decoration-[#D4AF37]/60 underline-offset-4 hover:text-white cursor-pointer"
            >
              Biryani
            </button>
            , or{' '}
            <button
              type="button"
              onClick={() => openChapter('Beverages')}
              className="text-[#F6E29C] underline decoration-[#D4AF37]/60 underline-offset-4 hover:text-white cursor-pointer"
            >
              Beverages
            </button>{' '}
            — to open its dishes and order straight from the scroll.
          </p>
        </div>

        {/* The Illuminated Royal Menu Folio Card */}
        <div
          ref={folioTopRef}
          className="relative rounded-sm border-2 border-[#D4AF37]/65 p-1.5 sm:p-2.5 bg-gradient-to-b from-[#49131B]/90 via-[#2E0B10]/95 to-[#49131B]/90 shadow-[0_28px_80px_rgba(0,0,0,0.58)]"
        >
          {/* Scroll-Driven Golden Silk Reading Ribbon */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-[#2B0A0F] overflow-hidden rounded-t-sm">
            <div
              className="h-full bg-gradient-to-r from-[#B08B22] via-[#F6E29C] to-[#D4AF37] origin-left transition-transform duration-150 ease-out"
              style={{ transform: `scaleX(${Math.max(0.04, scrollProgress)})` }}
            />
          </div>

          <div className="relative folio-sheet text-[#2C0E13] border border-[#B08B22]/60 rounded-sm px-4 py-6 sm:px-8 sm:py-9 md:px-11 md:py-11">
            {/* Ornate Antique Brass Corner Filigrees */}
            <CornerFiligree position="tl" />
            <CornerFiligree position="tr" />
            <CornerFiligree position="bl" />
            <CornerFiligree position="br" />

            {/* Folio Top Controls Bar */}
            <div className="relative flex flex-col gap-4 pb-6 mb-7 border-b-2 border-[#B08B22]/35">
              {/* Row 1: View Mode Switch + Order Bag */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center p-1 bg-[#EFE2C6] border border-[#B08B22]/35 rounded-sm">
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setViewMode('contents');
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 text-xs font-semibold tracking-wider uppercase rounded-sm transition-colors cursor-pointer ${
                      viewMode === 'contents' && !isSearching
                        ? 'bg-[#4A1018] text-[#F6E29C]'
                        : 'text-[#4A1018]/80 hover:text-[#4A1018]'
                    }`}
                  >
                    <List className="w-3.5 h-3.5" />
                    Contents
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setViewMode('scrollbook');
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 text-xs font-semibold tracking-wider uppercase rounded-sm transition-colors cursor-pointer ${
                      viewMode === 'scrollbook' && !isSearching
                        ? 'bg-[#4A1018] text-[#F6E29C]'
                        : 'text-[#4A1018]/80 hover:text-[#4A1018]'
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    Scroll Book
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onOpenCart}
                  className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 bg-[#4A1018] hover:bg-[#611722] text-[#F6E29C] text-xs font-semibold tracking-wider uppercase rounded-sm transition-colors cursor-pointer whitespace-nowrap shadow-sm"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span className="tabular-nums">
                    Bag ({cartCount}){cartTotal > 0 ? ` · ₹${cartTotal}` : ''}
                  </span>
                </button>
              </div>

              {/* Row 2: Search + Diet Filter */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-lg">
                  <Search className="w-4 h-4 text-[#6B3A40] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search any dish (e.g. Shorba, Tundey, Biryani, Kulfi)..."
                    aria-label="Search menu dishes"
                    className="w-full pl-10 pr-9 py-2.5 bg-white/85 border border-[#4A1018]/22 focus:border-[#B08B22] focus:outline-none text-sm text-[#2C0E13] placeholder:text-[#6B3A40]/60 rounded-sm"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label="Clear search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B3A40] hover:text-[#4A1018] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="inline-flex items-center gap-1 p-1 bg-[#EFE2C6] border border-[#B08B22]/30 rounded-sm self-start md:self-auto">
                  {DIET_FILTERS.map((f) => (
                    <button
                      key={f.key}
                      type="button"
                      onClick={() => setDietFilter(f.key)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-sm transition-colors whitespace-nowrap cursor-pointer ${
                        dietFilter === f.key
                          ? 'bg-[#4A1018] text-[#FAF2E3]'
                          : 'text-[#4A1018]/80 hover:text-[#4A1018]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* ===== VIEW A: LIVE SEARCH RESULTS ===== */}
            {isSearching ? (
              <div className="folio-turn">
                <div className="flex flex-wrap items-baseline justify-between gap-3 mb-6 pb-3 border-b border-[#4A1018]/15">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.2em] text-[#8B6B15] font-semibold">
                      Search Results
                    </p>
                    <h3 className="font-royal text-3xl font-bold text-[#4A1018]">
                      &ldquo;{query.trim()}&rdquo;
                    </h3>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold text-[#6E4822] tabular-nums">
                      {searchResults.length} {searchResults.length === 1 ? 'dish' : 'dishes'} found
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      className="text-xs font-semibold text-[#4A1018] underline underline-offset-4 cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                </div>

                {groupedSearchResults.length === 0 ? (
                  <div className="py-14 text-center border border-dashed border-[#4A1018]/25 bg-white/40 rounded-sm">
                    <p className="font-royal text-2xl text-[#4A1018] mb-2">
                      No dishes matched your search
                    </p>
                    <p className="text-sm text-[#4B262B]/75 mb-5">
                      Try another dish name or reset filters to browse the Table of Contents.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setQuery('');
                        setDietFilter('all');
                        setViewMode('contents');
                      }}
                      className="px-5 py-2 text-xs font-semibold uppercase tracking-wider bg-[#4A1018] text-[#FAF2E3] rounded-sm cursor-pointer"
                    >
                      Return to Contents
                    </button>
                  </div>
                ) : (
                  <div className="space-y-9">
                    {groupedSearchResults.map((group) => (
                      <div key={group.category}>
                        <div className="flex items-center justify-between gap-3 mb-4 pb-2 border-b border-[#B08B22]/35">
                          <h4 className="font-royal text-2xl font-bold text-[#4A1018]">
                            {group.category}
                          </h4>
                          <button
                            type="button"
                            onClick={() => openChapter(group.category)}
                            className="text-xs font-semibold text-[#8B6B15] hover:text-[#4A1018] cursor-pointer"
                          >
                            Open full chapter →
                          </button>
                        </div>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                          {group.items.map(renderDishCard)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : viewMode === 'contents' ? (
              /* ===== VIEW B: ILLUMINATED TABLE OF CONTENTS ===== */
              <div className="folio-turn">
                {/* Mughal Arch Title Banner */}
                <div className="text-center pb-8 mb-8 border-b border-[#B08B22]/35">
                  <svg
                    viewBox="0 0 180 28"
                    aria-hidden="true"
                    className="w-40 h-7 mx-auto mb-2 text-[#B08B22]"
                  >
                    <path
                      d="M6 20 H66 C76 20 82 14 90 5 C98 14 104 20 114 20 H174"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.4"
                    />
                    <circle cx="90" cy="14" r="2.8" fill="currentColor" />
                    <circle cx="58" cy="20" r="1.6" fill="currentColor" />
                    <circle cx="122" cy="20" r="1.6" fill="currentColor" />
                  </svg>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#8B6B15]">
                    Table of Contents · {MENU_CATEGORIES.length} Royal Chapters
                  </p>
                  <h3 className="font-royal text-3xl sm:text-4xl font-bold text-[#4A1018] mt-1">
                    Select a Chapter to Browse &amp; Order
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5B2D33]/80 mt-1.5">
                    {dietFilteredMenu.length} dishes currently visible under{' '}
                    <span className="font-semibold text-[#4A1018]">
                      {DIET_FILTERS.find((d) => d.key === dietFilter)?.label}
                    </span>
                  </p>
                </div>

                {/* 6 Course Sections with All 21 Menu Category Headings */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-10 gap-y-10">
                  {COURSE_GROUPS.map((course, idx) => (
                    <div
                      key={course.id}
                      className="flex flex-col transition-all duration-500"
                      style={
                        reducedMotion
                          ? undefined
                          : {
                              transform: `translate3d(0, ${
                                Math.max(0, 1 - scrollProgress * 2.1 - idx * 0.04) * 14
                              }px, 0)`,
                            }
                      }
                    >
                      {/* Course Group Heading */}
                      <div className="flex items-end justify-between gap-3 pb-2.5 mb-2 border-b-2 border-[#4A1018]/25">
                        <div>
                          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-[#8B6B15]">
                            <span>Course {course.roman}</span>
                            <span>·</span>
                            <span>{course.urduTitle}</span>
                          </div>
                          <h4 className="font-royal text-2xl sm:text-[27px] font-bold text-[#4A1018] leading-tight mt-0.5">
                            {course.title}
                          </h4>
                        </div>
                        <span className="text-[11px] font-medium text-[#6E4822] hidden sm:inline whitespace-nowrap pb-1">
                          {course.categories.length}{' '}
                          {course.categories.length === 1 ? 'chapter' : 'chapters'}
                        </span>
                      </div>
                      <p className="text-xs text-[#5B2D33]/75 mb-2.5 italic font-royal text-[15px]">
                        {course.subtitle}
                      </p>

                      {/* Clickable Category Heading Entries */}
                      <div className="divide-y divide-[#B08B22]/20">
                        {course.categories.map(renderCategoryHeadingEntry)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : viewMode === 'chapter' ? (
              /* ===== VIEW C: OPENED SINGLE CATEGORY CHAPTER ===== */
              <div key={activeCategory} className="folio-turn">
                {/* Back to Contents + Quick Chapter Switcher Strip */}
                <div className="flex flex-col gap-4 mb-7">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setViewMode('contents');
                        scrollFolioIntoView();
                      }}
                      className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#4A1018] hover:text-[#8B6B15] transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      Back to Table of Contents
                    </button>

                    <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8B6B15] tabular-nums">
                      Chapter {activeMeta?.roman} of XXI
                    </span>
                  </div>

                  {/* Horizontal Quick-Jump Chapter Strip */}
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-2 border-y border-[#B08B22]/25">
                    {MENU_CATEGORIES.map((cat) => {
                      const isActive = cat === activeCategory;
                      const bagQty = bagCountByCategory[cat] ?? 0;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setActiveCategory(cat)}
                          className={`px-3 py-1.5 text-[11px] font-semibold rounded-sm border transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
                            isActive
                              ? 'bg-[#4A1018] text-[#F6E29C] border-[#4A1018]'
                              : 'bg-white/60 text-[#4A1018]/80 border-[#4A1018]/16 hover:border-[#B08B22]'
                          }`}
                        >
                          <span>{cat}</span>
                          {bagQty > 0 && (
                            <span
                              className={`text-[10px] font-bold px-1 rounded-sm tabular-nums ${
                                isActive ? 'bg-[#D4AF37] text-[#2C0E13]' : 'bg-[#4A1018] text-[#F6E29C]'
                              }`}
                            >
                              {bagQty}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Chapter Header Banner */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 pb-6 mb-7 border-b-2 border-[#4A1018]/20">
                  <div className="flex items-center gap-4">
                    {activeMeta?.accentImage ? (
                      <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden border-2 border-[#D4AF37] shadow-md shrink-0 bg-[#1B070A]">
                        <img
                          src={activeMeta.accentImage}
                          alt={activeCategory}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover scale-125"
                        />
                      </div>
                    ) : (
                      <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-sm border-2 border-[#B08B22]/65 bg-[#4A1018] text-[#F6E29C] flex items-center justify-center font-royal text-2xl sm:text-3xl font-bold shrink-0">
                        {activeMeta?.roman}
                      </div>
                    )}
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#8B6B15]">
                        Chapter {activeMeta?.roman} · {activeItems.length}{' '}
                        {activeItems.length === 1 ? 'dish' : 'dishes'}
                      </p>
                      <h3 className="font-royal text-[clamp(2rem,3.6vw,3rem)] font-bold text-[#4A1018] leading-[1.06]">
                        {activeCategory}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#5B2D33]/80 mt-0.5">
                        {activeMeta?.note}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Dishes Grid inside Opened Chapter */}
                {activeItems.length === 0 ? (
                  <div className="py-12 text-center border border-dashed border-[#4A1018]/25 bg-white/45 rounded-sm">
                    <p className="font-royal text-2xl text-[#4A1018] mb-2">
                      No {dietFilter} dishes in {activeCategory}
                    </p>
                    <p className="text-sm text-[#4B262B]/75 mb-4">
                      Switch your dietary filter to All to view every dish in this chapter.
                    </p>
                    <button
                      type="button"
                      onClick={() => setDietFilter('all')}
                      className="px-4 py-2 text-xs font-semibold uppercase tracking-wider bg-[#4A1018] text-[#FAF2E3] rounded-sm cursor-pointer"
                    >
                      Show All Dishes
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
                    {activeItems.map(renderDishCard)}
                  </div>
                )}

                {/* Folio Page-Turn Navigation Footer */}
                <div className="mt-10 pt-6 border-t border-[#B08B22]/35 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                  <div className="flex items-center justify-between sm:justify-start gap-3">
                    {prevCategory ? (
                      <button
                        type="button"
                        onClick={() => openChapter(prevCategory)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#4A1018]/25 bg-white/60 hover:border-[#4A1018] hover:bg-white text-xs font-semibold text-[#4A1018] rounded-sm transition-colors cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>{prevCategory}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setViewMode('contents');
                          scrollFolioIntoView();
                        }}
                        className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#4A1018]/25 bg-white/60 hover:border-[#4A1018] text-xs font-semibold text-[#4A1018] rounded-sm transition-colors cursor-pointer"
                      >
                        <List className="w-3.5 h-3.5" />
                        <span>Contents Index</span>
                      </button>
                    )}

                    {nextCategory && (
                      <button
                        type="button"
                        onClick={() => openChapter(nextCategory)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#4A1018] hover:bg-[#611722] text-xs font-semibold text-[#F6E29C] rounded-sm transition-colors cursor-pointer"
                      >
                        <span>Next: {nextCategory}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {cartCount > 0 && (
                    <button
                      type="button"
                      onClick={onOpenCart}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#D4AF37] hover:bg-[#E5C358] text-[#1A0709] text-xs font-bold uppercase tracking-wider rounded-sm transition-colors cursor-pointer tabular-nums"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      Place Order ({cartCount} · ₹{cartTotal})
                    </button>
                  )}
                </div>
              </div>
            ) : (
              /* ===== VIEW D: FULL SCROLL BOOK WITH STICKY SCROLL-SPY INDEX ===== */
              <div className="folio-turn grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)] gap-8 lg:gap-10">
                {/* Sticky Left Table-of-Contents Scroll-Spy Rail */}
                <aside className="hidden lg:block">
                  <div className="sticky top-24 pr-4 border-r border-[#B08B22]/30 max-h-[calc(100vh-8rem)] overflow-y-auto no-scrollbar">
                    <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#8B6B15] mb-3">
                      Chapter Index
                    </p>
                    <nav aria-label="Menu chapter index" className="space-y-0.5">
                      {MENU_CATEGORIES.map((cat) => {
                        const meta = CATEGORY_META[cat];
                        const isActive = scrollSpyCategory === cat;
                        const count = categoryStats[cat]?.count ?? 0;
                        return (
                          <button
                            key={cat}
                            type="button"
                            disabled={count === 0}
                            onClick={() => jumpToScrollBookCategory(cat)}
                            className={`w-full text-left flex items-center justify-between gap-2 px-2.5 py-2 rounded-sm text-xs transition-colors ${
                              count === 0
                                ? 'opacity-35 cursor-not-allowed'
                                : isActive
                                ? 'bg-[#4A1018] text-[#F6E29C] font-semibold cursor-pointer'
                                : 'text-[#3F131A]/80 hover:bg-[#EFE2C6] hover:text-[#4A1018] cursor-pointer'
                            }`}
                          >
                            <span className="truncate">
                              <span className="font-royal mr-2 opacity-75">{meta?.roman}.</span>
                              {cat}
                            </span>
                            <span className="text-[10px] tabular-nums opacity-75 shrink-0">
                              {count}
                            </span>
                          </button>
                        );
                      })}
                    </nav>
                  </div>
                </aside>

                {/* Mobile Horizontal Jump Strip */}
                <div className="lg:hidden flex items-center gap-1.5 overflow-x-auto no-scrollbar py-2 border-b border-[#B08B22]/25 -mt-2">
                  {MENU_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => jumpToScrollBookCategory(cat)}
                      className={`px-3 py-1.5 text-[11px] font-semibold rounded-sm border whitespace-nowrap shrink-0 cursor-pointer ${
                        scrollSpyCategory === cat
                          ? 'bg-[#4A1018] text-[#F6E29C] border-[#4A1018]'
                          : 'bg-white/60 text-[#4A1018]/80 border-[#4A1018]/18'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* All Chapters Stacked Smoothly */}
                <div className="space-y-14 min-w-0">
                  {MENU_CATEGORIES.map((cat) => {
                    const stat = categoryStats[cat];
                    if (!stat || stat.count === 0) return null;
                    const meta = CATEGORY_META[cat];
                    return (
                      <div
                        key={cat}
                        ref={(el) => {
                          chapterRefs.current[cat] = el;
                        }}
                        className="scroll-mt-28"
                      >
                        <div className="flex items-baseline justify-between gap-4 pb-3 mb-5 border-b-2 border-[#4A1018]/25">
                          <div>
                            <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#8B6B15]">
                              Chapter {meta?.roman}
                            </span>
                            <h3 className="font-royal text-3xl sm:text-[34px] font-bold text-[#4A1018] leading-tight">
                              {cat}
                            </h3>
                          </div>
                          <button
                            type="button"
                            onClick={() => openChapter(cat)}
                            className="text-xs font-semibold text-[#8B6B15] hover:text-[#4A1018] whitespace-nowrap cursor-pointer"
                          >
                            Focus view →
                          </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {stat.items.map(renderDishCard)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Authentic Footnote from Agra Nawaabs PDF Menu */}
            <p className="mt-10 pt-5 border-t border-[#B08B22]/30 text-xs text-[#6E4822] text-center">
              Any breads with added butter: ₹10 extra · 5% service charge on dine-in · Prices are excluding GST.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
