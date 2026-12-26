import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

import { ASSETS } from '../data/siteContent';

interface NavbarProps {
  storeName: string;
  onRequestQuote: () => void;
}

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Products', href: '#products' },
  { label: 'Fabrication', href: '#fabrication' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'Reviews', href: '#reviews' },
  { label: 'Contact', href: '#contact' },
];

function BrandWordmark({ storeName }: { storeName: string }) {
  const normalized = storeName.trim();
  const isDefaultStore =
    normalized.toLowerCase() === 'sangla paint & hardware store';

  if (isDefaultStore) {
    return (
      <span className="flex flex-col leading-none">
        <span className="font-display font-extrabold text-[21px] sm:text-[24px] tracking-[0.2em] uppercase bg-gradient-to-b from-white via-[#fff5c7] to-[#f5c518] bg-clip-text text-transparent drop-shadow-[0_2px_10px_rgba(245,197,24,0.22)]">
          Sangla
        </span>
        <span className="flex items-center gap-1.5 my-[4px]" aria-hidden="true">
          <span className="h-[2px] w-7 rounded-full bg-brand-green-soft" />
          <span className="w-[5px] h-[5px] rotate-45 bg-brand-gold shrink-0" />
          <span className="h-[1.5px] flex-1 bg-gradient-to-r from-brand-gold via-brand-gold/60 to-transparent" />
        </span>
        <span className="font-sans text-[9.5px] sm:text-[10px] tracking-[0.19em] uppercase text-white/90 flex items-center gap-1.5">
          <span className="font-bold text-white">Paint</span>
          <span className="font-bold text-emerald-300">&amp;</span>
          <span className="font-semibold text-white/85">Hardware Store</span>
        </span>
      </span>
    );
  }

  return (
    <span className="flex flex-col leading-none gap-[5px] min-w-0">
      <span className="font-display font-extrabold text-[18px] sm:text-[20px] tracking-[0.08em] uppercase bg-gradient-to-b from-white via-[#fff5c7] to-[#f5c518] bg-clip-text text-transparent truncate max-w-[240px]">
        {normalized}
      </span>
      <span className="flex items-center gap-1.5" aria-hidden="true">
        <span className="h-[2px] w-7 rounded-full bg-brand-green-soft" />
        <span className="w-[5px] h-[5px] rotate-45 bg-brand-gold shrink-0" />
        <span className="h-[1.5px] w-20 bg-gradient-to-r from-brand-gold to-transparent" />
      </span>
    </span>
  );
}

export function Navbar({ storeName, onRequestQuote }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 glass-nav-indigo ${
        scrolled ? 'shadow-lg shadow-royal-950/25' : 'shadow-sm shadow-royal-950/10'
      }`}
    >
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 h-18 flex items-center justify-between gap-6">
        {/* Zone 1: Clean Unframed Paintbrush Photo + Sculpted Signboard Wordmark */}
        <a
          href="#home"
          className="group flex items-center gap-3 shrink-0 whitespace-nowrap"
          aria-label={storeName}
        >
          <img
            src={ASSETS.logo}
            alt="Wooden paintbrush painting a glossy green and gold stroke"
            referrerPolicy="no-referrer"
            className="w-14 h-14 sm:w-16 sm:h-16 object-contain shrink-0 brand-brush-blend drop-shadow-[0_4px_12px_rgba(0,0,0,0.45)] transition-transform duration-300 group-hover:scale-108 group-hover:-rotate-3"
          />
          <span
            className="w-[2px] h-10 bg-gradient-to-b from-brand-gold via-brand-green-soft to-brand-gold/25 shrink-0"
            aria-hidden="true"
          />
          <BrandWordmark storeName={storeName} />
        </a>

        {/* Zone 2: Concise single-line text nav links */}
        <nav className="hidden md:flex items-center gap-5 lg:gap-6 text-sm font-medium text-white/85">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hover:text-white transition-colors relative py-1 whitespace-nowrap shrink-0 after:content-[''] after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-brand-gold after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:origin-left"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onRequestQuote}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 rounded-lg btn-brand-green text-xs font-semibold tracking-wide whitespace-nowrap shrink-0"
          >
            Request Quote
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            className="md:hidden p-2 rounded-lg text-white hover:bg-white/10 transition-colors"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Subtle Green/Gold/Indigo Signboard Accent Line */}
      <div className="h-[2px] w-full shop-accent-stripe" aria-hidden="true" />

      {/* Mobile Navigation Drawer */}
      {menuOpen && (
        <div className="md:hidden bg-royal-950/98 backdrop-blur-xl border-b border-white/15 px-5 py-5 space-y-2">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="block py-2.5 text-sm font-medium text-white/90 hover:text-brand-gold border-b border-white/10"
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onRequestQuote();
            }}
            className="w-full mt-3 py-3 rounded-lg btn-brand-green text-sm font-semibold"
          >
            Request Quote
          </button>
        </div>
      )}
    </header>
  );
}
