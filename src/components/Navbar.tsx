import { useState, useEffect } from 'react';
import { Menu, ShieldCheck, X } from 'lucide-react';

interface NavbarProps {
  onReserveClick: () => void;
  onAdminClick: () => void;
}

const NAV_LINKS = [
  { label: 'Chef', href: '#chef' },
  { label: 'Signatures', href: '#signatures' },
  { label: 'Menu', href: '#menu' },
  { label: 'Reviews', href: '#reviews' },
  { label: 'Location', href: '#location' },
];

export default function Navbar({ onReserveClick, onAdminClick }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-300 ${
        scrolled
          ? 'bg-[#190609]/95 backdrop-blur-md border-b border-[#D4AF37]/25'
          : 'bg-gradient-to-b from-[#150507]/85 to-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 md:px-8 h-16 md:h-[72px] flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="font-royal text-2xl md:text-[26px] font-semibold tracking-wide text-[#F6E29C] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#D4AF37]"
        >
          The Nawaabs
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#FBF3E4]/85" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hover:text-[#F2D98B] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#D4AF37]/60"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Primary action + discreet Admin button (+ mobile menu trigger) */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onAdminClick}
            title="Admin Dashboard"
            aria-label="Open Admin Dashboard"
            className="hidden md:inline-flex items-center justify-center w-9 h-9 border border-[#D4AF37]/35 text-[#F6E29C]/85 hover:text-[#F6E29C] hover:bg-[#D4AF37]/12 rounded-sm transition-colors cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onReserveClick}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-xs font-semibold tracking-wider uppercase text-[#1A0709] bg-[#D4AF37] hover:bg-[#E5C358] transition-colors rounded-sm whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6E29C]"
          >
            Reserve Table
          </button>
          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden w-10 h-10 inline-flex items-center justify-center border border-[#D4AF37]/40 rounded-sm text-[#F6E29C] hover:bg-[#D4AF37]/10 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#190609]/98 backdrop-blur-lg border-b border-[#D4AF37]/25 px-5 py-5">
          <nav className="flex flex-col gap-3" aria-label="Mobile">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-2 text-base font-medium text-[#FBF3E4]/90 hover:text-[#F2D98B] border-b border-[#D4AF37]/10"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onReserveClick();
              }}
              className="mt-3 w-full py-3 text-sm font-semibold tracking-wider uppercase text-[#1A0709] bg-[#D4AF37] hover:bg-[#E5C358] transition-colors rounded-sm cursor-pointer"
            >
              Reserve Table
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onAdminClick();
              }}
              className="w-full py-2.5 text-xs font-semibold tracking-wider uppercase text-[#F6E29C] border border-[#D4AF37]/35 hover:bg-[#D4AF37]/10 transition-colors rounded-sm cursor-pointer inline-flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              Admin Portal
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
