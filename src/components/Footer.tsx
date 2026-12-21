import { RESTAURANT_INFO } from '../data/restaurantData';

interface FooterProps {
  onAdminClick?: () => void;
}

export default function Footer({ onAdminClick }: FooterProps) {
  return (
    <footer className="bg-[#120406] text-[#F2E5CF]/78 border-t border-[#D4AF37]/25 py-14">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#D4AF37]/15">
          <div className="md:col-span-5">
            <p className="font-royal text-3xl font-semibold text-[#F6E29C] mb-1">
              {RESTAURANT_INFO.name}
            </p>
            <p className="font-royal italic text-lg text-[#E5C358]/90 mb-3">
              {RESTAURANT_INFO.tagline}
            </p>
            <p className="text-xs leading-relaxed max-w-sm text-[#F2E5CF]/68">
              Authentic Awadhi &amp; Mughlai dining crafted by {RESTAURANT_INFO.chefName}. Branches in {RESTAURANT_INFO.branches.join(' · ')}.
            </p>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs uppercase tracking-[0.2em] text-[#E5C358] font-medium mb-3">
              Explore
            </p>
            <ul className="space-y-2 text-sm">
              <li><a href="#chef" className="hover:text-[#F6E29C] transition-colors">Chef Naved Patel</a></li>
              <li><a href="#signatures" className="hover:text-[#F6E29C] transition-colors">Signature Dishes</a></li>
              <li><a href="#menu" className="hover:text-[#F6E29C] transition-colors">Full Menu</a></li>
              <li><a href="#reviews" className="hover:text-[#F6E29C] transition-colors">Guest Reviews</a></li>
              <li><a href="#reserve" className="hover:text-[#F6E29C] transition-colors">Reserve a Table</a></li>
              {onAdminClick && (
                <li>
                  <button
                    type="button"
                    onClick={onAdminClick}
                    className="text-[#E5C358]/80 hover:text-[#F6E29C] transition-colors cursor-pointer"
                  >
                    Admin Portal
                  </button>
                </li>
              )}
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="text-xs uppercase tracking-[0.2em] text-[#E5C358] font-medium mb-3">
              Agra Flagship
            </p>
            <p className="text-sm leading-relaxed text-[#F2E5CF]/80 mb-2">
              {RESTAURANT_INFO.address}
            </p>
            <p className="text-sm tabular-nums text-[#F6E29C]">
              <a href={RESTAURANT_INFO.phoneHref} className="hover:underline">
                {RESTAURANT_INFO.phone}
              </a>
            </p>
            <p className="text-xs text-[#F2E5CF]/65 mt-1">{RESTAURANT_INFO.hours}</p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#F2E5CF]/55">
          <p>© {new Date().getFullYear()} The Nawaabs. All rights reserved.</p>
          <p>We charge 5% service charge · Prices are excluding GST.</p>
        </div>
      </div>
    </footer>
  );
}
