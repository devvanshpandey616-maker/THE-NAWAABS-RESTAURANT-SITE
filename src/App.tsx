import { useCallback, useEffect, useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import ChefSection from './components/ChefSection';
import SignatureCarousel from './components/SignatureCarousel';
import MenuSection from './components/MenuSection';
import AmbienceGallery from './components/AmbienceGallery';
import ReviewsSection from './components/ReviewsSection';
import ReservationSection from './components/ReservationSection';
import LocationMapSection from './components/LocationMapSection';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import AdminDashboard from './components/AdminDashboard';
import type { CartItem, DietType, MenuItem } from './types';

export default function App() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [liveMenu, setLiveMenu] = useState<MenuItem[] | undefined>(undefined);
  const [toast, setToast] = useState<string | null>(null);
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  const fetchLiveMenu = useCallback(() => {
    fetch('/api/menu')
      .then((r) => r.json())
      .then((data: { menu?: MenuItem[] }) => {
        if (Array.isArray(data.menu) && data.menu.length > 0) {
          setLiveMenu(data.menu);
        }
      })
      .catch(() => {
        // Keep bundled FULL_MENU fallback cleanly
      });
  }, []);

  useEffect(() => {
    fetchLiveMenu();
    if (window.location.hash === '#admin') {
      setAdminOpen(true);
    }
  }, [fetchLiveMenu]);

  // Listen for Case A Demo Key quota exhaustion events
  useEffect(() => {
    const handler = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handler);
    return () => window.removeEventListener('gmp-quota-exceeded', handler);
  }, []);

  // Auto-dismiss add-to-bag toast
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(id);
  }, [toast]);

  const scrollToReserve = () => {
    const el = document.getElementById('reserve');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleAddToCart = (item: {
    id: string;
    name: string;
    variant: string;
    price: number;
    diet: DietType;
  }) => {
    const key = `${item.id}::${item.variant}`;
    setCart((prev) => {
      const existing = prev.find((c) => c.key === key);
      if (existing) {
        return prev.map((c) => (c.key === key ? { ...c, quantity: c.quantity + 1 } : c));
      }
      return [...prev, { key, ...item, quantity: 1 }];
    });
    setToast(`Added ${item.name} (${item.variant})`);
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.key === key ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setCart((prev) => prev.filter((c) => c.key !== key));
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-[#1B070A] text-[#FBF3E4]">
      {/* Demo Key Quota Banner (shown only if quota is hit) */}
      {gmpQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <Navbar onReserveClick={scrollToReserve} onAdminClick={() => setAdminOpen(true)} />

      <main>
        {/* 1. Royal Hero Section with 4-Stage Nalli Nihari Scroll Animation */}
        <HeroSection onReserveClick={scrollToReserve} onAddToCart={handleAddToCart} />

        {/* 2. Chef Naved Patel Profile & Heritage */}
        <ChefSection />

        {/* 3. Signature Dishes — Marble Lazy-Susan Carousel + All 7 Signatures */}
        <SignatureCarousel onAddToCart={handleAddToCart} onReserveClick={scrollToReserve} />

        {/* 4. Virtual Scroll-Driven Mughlai Menu Card (Dastarkhwan Folio) */}
        <MenuSection
          menuItems={liveMenu}
          cart={cart}
          onAddToCart={handleAddToCart}
          onUpdateQty={handleUpdateQty}
          cartCount={cartCount}
          onOpenCart={() => setCartOpen(true)}
        />

        {/* 5. Tajganj Agra Ambience Gallery */}
        <AmbienceGallery />

        {/* 6. Guest Reviews & Submission */}
        <ReviewsSection />

        {/* 7. Online Table Reservations & Lookup */}
        <ReservationSection />

        {/* 8. Live Location Google Map */}
        <LocationMapSection />
      </main>

      <Footer onAdminClick={() => setAdminOpen(true)} />

      {/* Slide-Over Order Bag & Razorpay Checkout */}
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCart([])}
      />

      {/* Interactive Admin Dashboard Portal */}
      <AdminDashboard
        open={adminOpen}
        onClose={() => setAdminOpen(false)}
        onMenuUpdated={fetchLiveMenu}
      />

      {/* Compact Floating Bag Button (visible when items added) */}
      {cartCount > 0 && !cartOpen && (
        <button
          type="button"
          onClick={() => setCartOpen(true)}
          aria-label={`Open order bag with ${cartCount} items`}
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 px-5 py-3 bg-[#D4AF37] hover:bg-[#E5C358] text-[#1A0709] text-xs font-bold tracking-wider uppercase rounded-sm shadow-[0_12px_30px_rgba(0,0,0,0.45)] transition-colors cursor-pointer"
        >
          <ShoppingBag className="w-4 h-4" />
          <span className="tabular-nums">Bag ({cartCount})</span>
        </button>
      )}

      {/* Brief Add-to-Bag Confirmation Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 bg-[#150507]/95 border border-[#D4AF37]/50 text-[#F6E29C] text-xs font-medium shadow-xl whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
