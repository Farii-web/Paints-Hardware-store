import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Droplets,
  ExternalLink,
  Facebook,
  Hammer,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  PaintBucket,
  Pencil,
  Phone,
  Plus,
  Search,
  Star,
  Wrench,
  X,
} from 'lucide-react';
import {
  ASSETS,
  buildWhatsAppUrl,
  CATALOG_PRODUCTS,
  CatalogProduct,
  CustomerReview,
  DEFAULT_CUSTOMER_REVIEWS,
  DEFAULT_STORE_PROFILE,
  GALLERY_PHOTOS,
  PRODUCT_CATEGORIES,
  ProductCategoryId,
  QUICK_SERVICES,
  REVIEW_SUMMARY,
  STORE_FAQS,
  StoreProfile,
  WHY_CHOOSE_ITEMS,
} from './data/siteContent';
import { Navbar } from './components/Navbar';
import { TiltCard } from './components/TiltCard';
import { Reveal } from './components/Reveal';
import { BeforeAfterSlider } from './components/BeforeAfterSlider';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CustomQuoteModal } from './components/CustomQuoteModal';
import { StoreSettingsModal } from './components/StoreSettingsModal';

const STORE_PROFILE_KEY = 'sangla_brand_site_profile_v3';
const REVIEWS_STORAGE_KEY = 'sangla_brand_reviews_v1';

function loadReviews(): CustomerReview[] {
  try {
    const raw = localStorage.getItem(REVIEWS_STORAGE_KEY);
    if (!raw) return DEFAULT_CUSTOMER_REVIEWS;
    const parsed = JSON.parse(raw) as CustomerReview[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_CUSTOMER_REVIEWS;
  } catch {
    return DEFAULT_CUSTOMER_REVIEWS;
  }
}

function loadStoreProfile(): StoreProfile {
  try {
    const raw = localStorage.getItem(STORE_PROFILE_KEY);
    if (!raw) return DEFAULT_STORE_PROFILE;
    return { ...DEFAULT_STORE_PROFILE, ...(JSON.parse(raw) as Partial<StoreProfile>) };
  } catch {
    return DEFAULT_STORE_PROFILE;
  }
}

export default function App() {
  const [loading, setLoading] = useState(true);
  const [storeProfile, setStoreProfile] = useState<StoreProfile>(loadStoreProfile);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Catalog filtering & search
  const [activeCategory, setActiveCategory] = useState<ProductCategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<CatalogProduct | null>(null);

  // Custom quote modal
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [quoteProject, setQuoteProject] = useState('');

  // Gallery filter & lightbox
  const [galleryFilter, setGalleryFilter] = useState('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // FAQ accordion
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // Customer reviews marquee & modal
  const [reviews, setReviews] = useState<CustomerReview[]>(loadReviews);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [newReviewAuthor, setNewReviewAuthor] = useState('');
  const [newReviewCategory, setNewReviewCategory] = useState('Happilac Paints');
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewText, setNewReviewText] = useState('');
  const [newReviewError, setNewReviewError] = useState('');

  // Contact form
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactError, setContactError] = useState('');
  const [contactSent, setContactSent] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 620);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORE_PROFILE_KEY, JSON.stringify(storeProfile));
    } catch {
      // ignore storage errors
    }
  }, [storeProfile]);

  useEffect(() => {
    try {
      localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(reviews));
    } catch {
      // ignore storage errors
    }
  }, [reviews]);

  // Replay smooth entrance motion whenever any button or anchor link is touched, then stop cleanly at rest
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const sectionTimers = new WeakMap<HTMLElement, number>();

    const replaySection = (el: HTMLElement) => {
      const target = el.closest('section') ?? el;
      const existingTimer = sectionTimers.get(target);
      if (existingTimer) window.clearTimeout(existingTimer);
      target.classList.remove('is-section-entering');
      void target.offsetWidth;
      target.classList.add('is-section-entering');
      const timer = window.setTimeout(() => {
        target.classList.remove('is-section-entering');
      }, 1050);
      sectionTimers.set(target, timer);
    };

    const handleGlobalClick = (e: MouseEvent) => {
      const raw = e.target as HTMLElement | null;
      if (!raw) return;

      const control = raw.closest('button, a') as HTMLElement | null;
      if (!control) return;

      // Crisp tactile press feedback on every button & link
      control.classList.remove('is-touch-pop');
      void control.offsetWidth;
      control.classList.add('is-touch-pop');
      window.setTimeout(() => control.classList.remove('is-touch-pop'), 420);

      // Replay target section entrance when touching any internal anchor link
      if (control.tagName === 'A') {
        const href = control.getAttribute('href');
        if (href && href.startsWith('#') && href.length > 1) {
          const id = href.slice(1);
          const targetEl = document.getElementById(id);
          if (targetEl) {
            replaySection(targetEl);
            // Also replay hero rise choreography smoothly when returning to #home
            if (id === 'home') {
              const heroNodes = targetEl.querySelectorAll(
                '.animate-hero-rise, .animate-hero-rise-delay-1, .animate-hero-rise-delay-2, .animate-hero-rise-delay-3'
              );
              heroNodes.forEach((node) => {
                const h = node as HTMLElement;
                h.style.animation = 'none';
                void h.offsetWidth;
                h.style.animation = '';
              });
            }
          }
        }
      }
    };

    document.addEventListener('click', handleGlobalClick, true);
    return () => document.removeEventListener('click', handleGlobalClick, true);
  }, []);

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewAuthor.trim() || !newReviewText.trim()) {
      setNewReviewError('Please enter the reviewer name and review text.');
      return;
    }
    const created: CustomerReview = {
      id: `rev-${Date.now()}`,
      author: newReviewAuthor.trim(),
      category: newReviewCategory.trim() || 'Store Customer',
      rating: newReviewRating,
      text: newReviewText.trim(),
      isSample: false,
    };
    setReviews((prev) => [created, ...prev]);
    setNewReviewAuthor('');
    setNewReviewCategory('Happilac Paints');
    setNewReviewRating(5);
    setNewReviewText('');
    setNewReviewError('');
    setReviewModalOpen(false);
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CATALOG_PRODUCTS.filter((prod) => {
      if (activeCategory !== 'all' && prod.category !== activeCategory) return false;
      if (!q) return true;
      return (
        prod.name.toLowerCase().includes(q) ||
        prod.code.toLowerCase().includes(q) ||
        prod.summary.toLowerCase().includes(q) ||
        prod.material.toLowerCase().includes(q) ||
        prod.finishes.some((f) => f.toLowerCase().includes(q))
      );
    });
  }, [activeCategory, searchQuery]);

  const galleryCategories = useMemo(
    () => ['All', ...Array.from(new Set(GALLERY_PHOTOS.map((g) => g.category)))],
    []
  );

  const visibleGallery = useMemo(
    () => GALLERY_PHOTOS.filter((g) => galleryFilter === 'All' || g.category === galleryFilter),
    [galleryFilter]
  );

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((idx) => (idx === null ? null : (idx + 1) % visibleGallery.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((idx) =>
          idx === null ? null : (idx - 1 + visibleGallery.length) % visibleGallery.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIndex, visibleGallery.length]);

  const handleExploreCategory = (categoryId: Exclude<ProductCategoryId, 'all'>) => {
    setActiveCategory(categoryId);
    setSearchQuery('');
    const el = document.getElementById('catalog-explorer');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        el.classList.remove('is-section-entering');
        void el.offsetWidth;
        el.classList.add('is-section-entering');
        window.setTimeout(() => el.classList.remove('is-section-entering'), 1050);
      }
    }
  };

  const openQuoteModal = (project = '') => {
    setQuoteProject(project);
    setQuoteOpen(true);
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactPhone.trim() || !contactMessage.trim()) {
      setContactError('Please fill in your name, phone number, and message.');
      return;
    }
    setContactError('');
    setContactSent(true);
  };

  const mapsEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
    storeProfile.mapsQuery || storeProfile.address
  )}&t=&z=13&ie=UTF8&iwloc=&output=embed`;

  const mapsExternalUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    storeProfile.mapsQuery || storeProfile.address
  )}`;

  const generalWaUrl = buildWhatsAppUrl(
    storeProfile.whatsappNumber,
    `Hello ${storeProfile.storeName}, I would like to inquire about your paints, hardware, steel products, or custom fabrication.`
  );

  return (
    <div className="min-h-screen bg-surface text-ink relative">
      {/* Smooth Royal Indigo Page Loading Curtain */}
      <div
        aria-hidden={!loading}
        className={`fixed inset-0 z-[100] bg-royal-950 flex flex-col items-center justify-center gap-4 transition-opacity duration-500 ${
          loading ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <img
          src={ASSETS.logo}
          alt="Wooden paintbrush painting a glossy green and gold stroke"
          referrerPolicy="no-referrer"
          className="w-32 h-32 sm:w-36 sm:h-36 object-contain brand-brush-blend drop-shadow-[0_12px_28px_rgba(0,0,0,0.5)]"
        />
        <div className="flex flex-col items-center text-center px-4">
          {storeProfile.storeName.toLowerCase() === 'sangla paint & hardware store' ? (
            <>
              <p className="font-display font-extrabold text-3xl sm:text-5xl leading-none tracking-[0.22em] uppercase bg-gradient-to-b from-white via-[#fff5c7] to-[#f5c518] bg-clip-text text-transparent">
                Sangla
              </p>
              <div className="flex items-center gap-2 my-2 w-56" aria-hidden="true">
                <span className="h-[2px] flex-1 bg-gradient-to-r from-transparent via-brand-green-soft to-brand-gold" />
                <span className="w-2 h-2 rotate-45 bg-brand-gold shrink-0" />
                <span className="h-[2px] flex-1 bg-gradient-to-l from-transparent via-brand-green-soft to-brand-gold" />
              </div>
              <p className="font-sans text-xs sm:text-sm tracking-[0.22em] uppercase text-white/90 flex items-center gap-2">
                <span className="font-bold text-white">Paint</span>
                <span className="font-bold text-emerald-300">&amp;</span>
                <span className="font-semibold text-white/85">Hardware Store</span>
              </p>
            </>
          ) : (
            <p className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {storeProfile.storeName}
            </p>
          )}
        </div>
        <p className="font-urdu text-white/80 text-base">سانگلہ پینٹ اینڈ ہارڈ ویئر</p>
        <div className="w-48 h-[3px] bg-white/15 overflow-hidden rounded-full mt-1">
          <div className="h-full w-full shop-accent-stripe animate-loader-bar" />
        </div>
      </div>

      {/* Royal Indigo Glass Top Navbar */}
      <Navbar storeName={storeProfile.storeName} onRequestQuote={() => openQuoteModal()} />

      <main>
        {/* 1. HOME HERO — Custom Symmetrical Showroom Wallpaper with Clean Centered Headline */}
        <section id="home" className="relative flex flex-col pt-18 bg-[#121315] overflow-hidden">
          <div className="relative min-h-[78vh] sm:min-h-[84vh] lg:min-h-[88vh] flex items-center justify-center bg-[#121315] overflow-hidden">
            <img
              src={ASSETS.hero}
              alt="Sangla Paint & Hardware Store storefront showing Happilac Paints signboard, Urdu name board, paint bucket banner, decorative green awning, and shop entrance"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-[center_32%] blur-[3px] scale-[1.05] brightness-[0.65] saturate-[0.88]"
            />
            {/* Soft dimmed royal-indigo overlay — keeps the real shopfront softly recognizable while keeping foreground white-and-gold headings crystal clear */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-[#0e0836]/76 via-[#0e0836]/66 to-[#0e0836]/84"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(ellipse_72%_64%_at_50%_50%,rgba(14,8,54,0.62)_0%,rgba(14,8,54,0.22)_66%,transparent_100%)]"
            />

            <div className="relative max-w-4xl w-full mx-auto px-6 sm:px-8 py-14 sm:py-20 text-center flex flex-col items-center">
              <div className="w-full space-y-5 flex flex-col items-center">
                <div className="space-y-3 flex flex-col items-center animate-hero-rise">
                  <div className="flex items-center justify-center gap-3 w-full max-w-xl">
                    <span
                      className="hidden sm:block h-[1px] flex-1 bg-gradient-to-r from-transparent to-brand-gold/65"
                      aria-hidden="true"
                    />
                    <p className="text-[11px] sm:text-xs font-semibold tracking-[0.17em] uppercase text-[#ffd64d] flex flex-wrap items-center justify-center gap-1.5 drop-shadow-[0_1px_8px_rgba(0,0,0,0.85)] whitespace-nowrap">
                      <MapPin className="w-3.5 h-3.5 shrink-0 text-emerald-300" />
                      <span>{storeProfile.address}, {storeProfile.cityRegion} · Authorized Happilac Dealer</span>
                    </p>
                    <span
                      className="hidden sm:block h-[1px] flex-1 bg-gradient-to-l from-transparent to-brand-gold/65"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="flex items-center justify-center gap-2 w-40" aria-hidden="true">
                    <span className="h-[2px] flex-1 rounded-full bg-brand-green-soft" />
                    <span className="w-[6px] h-[6px] rotate-45 bg-brand-gold shrink-0" />
                    <span className="h-[2px] flex-1 rounded-full bg-brand-gold/80" />
                  </div>
                </div>

                <div className="space-y-2 animate-hero-rise-delay-1">
                  <h1
                    className="font-display font-extrabold tracking-[-0.02em] leading-[1.07] text-balance drop-shadow-[0_8px_28px_rgba(0,0,0,0.72)]"
                    style={{ fontSize: 'clamp(2.2rem, 4.7vw, 4.1rem)' }}
                  >
                    <span className="block text-white">Everything You Need</span>
                    <span className="block bg-gradient-to-b from-white via-[#fff4c4] to-[#f5c518] bg-clip-text text-transparent">
                      Under One Roof
                    </span>
                  </h1>

                  <div className="flex items-center justify-center gap-4 pt-1">
                    <span
                      className="hidden sm:block h-[1px] w-14 bg-gradient-to-r from-transparent to-brand-gold/75"
                      aria-hidden="true"
                    />
                    <p className="font-urdu text-[#ffd64d] text-2xl sm:text-[30px] font-semibold leading-[1.6] py-0.5 drop-shadow-[0_3px_14px_rgba(0,0,0,0.85)]">
                      سانگلہ پینٹ اینڈ ہارڈ ویئر
                    </p>
                    <span
                      className="hidden sm:block h-[1px] w-14 bg-gradient-to-l from-transparent to-brand-gold/75"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                <p className="text-sm sm:text-base lg:text-[17px] text-white/92 font-medium leading-[1.7] max-w-2xl drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)] animate-hero-rise-delay-2">
                  Original <strong className="font-bold text-[#ffd64d]">Happilac Paints</strong>, paint drums, water motors, fancy taps &amp; showers, door locks &amp; stands, custom iron doors, steel fabrication, and made-to-measure fridge jali.
                </p>

                {/* Centered Action Row */}
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2 animate-hero-rise-delay-3">
                  <a
                    href="#products"
                    className="group inline-flex items-center gap-2 px-6 sm:px-7 py-3.5 rounded-lg btn-brand-green text-sm font-semibold whitespace-nowrap shadow-[0_12px_30px_-8px_rgba(11,142,74,0.65)]"
                  >
                    Explore Our Products
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                  </a>
                  <a
                    href={generalWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 sm:px-6 py-3.5 rounded-lg border border-white/35 bg-black/40 backdrop-blur-md hover:bg-white/20 hover:border-white/65 text-white text-sm font-semibold transition-all whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4 text-emerald-300" />
                    WhatsApp Now
                  </a>
                  <a
                    href={mapsExternalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-5 py-3.5 rounded-lg border border-white/28 bg-black/35 backdrop-blur-md hover:bg-white/20 text-white text-sm font-semibold transition-all whitespace-nowrap"
                  >
                    <ExternalLink className="w-4 h-4 text-brand-gold" />
                    Directions
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive 4-Column Quick Department Strip */}
          <div className="relative border-t border-line bg-white">
            <div className="max-w-[1380px] mx-auto px-5 sm:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-line">
              {QUICK_SERVICES.map((svc, idx) => {
                const Icon =
                  idx === 0
                    ? PaintBucket
                    : idx === 1
                    ? Droplets
                    : idx === 2
                    ? Wrench
                    : Hammer;
                return (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => handleExploreCategory(svc.id)}
                    className="group text-left py-5 sm:px-5 first:sm:pl-0 last:sm:pr-0 flex items-center gap-3.5 hover:bg-canvas/70 transition-colors"
                  >
                    <span className="w-10 h-10 rounded-xl bg-royal-50 text-royal-800 group-hover:bg-brand-green group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                      <Icon className="w-5 h-5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-bold text-royal-950 group-hover:text-brand-green transition-colors truncate">
                        {svc.title}
                      </span>
                      <span className="block text-xs text-ink-muted truncate mt-0.5">
                        {svc.subtitle}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="h-[3px] w-full shop-accent-stripe" aria-hidden="true" />
        </section>

        {/* 2. ABOUT US — Crisp White Canvas + Happilac Paints Studio Showcase (no duplicate storefront photo) */}
        <section id="about" className="py-20 lg:py-28 bg-surface">
          <div className="max-w-[1380px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <Reveal className="lg:col-span-6 space-y-6">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-brand-green uppercase tracking-[0.12em]">
                  About Our Store
                </p>
                <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-royal-950 text-balance leading-tight">
                  A Complete Destination for Paints, Hardware &amp; Custom Steelcraft
                </h2>
                <p className="font-urdu text-royal-800 text-xl font-semibold pt-1">
                  سانگلہ پینٹ اور عمومی ہارڈ ویئر سٹور
                </p>
              </div>

              <p className="text-base text-ink-secondary leading-relaxed max-w-xl">
                Serving homeowners, builders, and contractors in <strong>Hajiabad, Faisalabad</strong>, we supply genuine <strong>Happilac Paints</strong>, full 16L paint drums, brushes and rollers, water motors, tank drums, designer entrance doors, handles, locks, door stands, fancy taps, showers, and complete bathroom and kitchen hardware under one trusted roof.
              </p>

              <p className="text-base text-ink-muted leading-relaxed max-w-xl">
                Alongside ready showroom stock in multiple contemporary finishes, our workshop fabricates custom iron doors, gates, safety grills, structural steel frames, and made-to-measure refrigerator wire racks (fridge jali) built exactly to your dimensions.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-4 border-t border-line">
                <div>
                  <p className="text-sm font-bold text-royal-900">Retail &amp; Wholesale</p>
                  <p className="text-xs text-ink-muted mt-1 leading-relaxed">
                    Honest pricing for single homes and bulk contractor orders.
                  </p>
                </div>
                <div>
                  <p className="text-sm font-bold text-royal-900">Shade Matching</p>
                  <p className="text-xs text-ink-muted mt-1 leading-relaxed">
                    Full Happilac Weather Shield, emulsion, and enamel shade guidance.
                  </p>
                </div>
                <div>
                  <p className="text-sm font-bold text-royal-900">In-House Welding</p>
                  <p className="text-xs text-ink-muted mt-1 leading-relaxed">
                    Custom iron doors, gates, grills, and fridge jali made to size.
                  </p>
                </div>
              </div>
            </Reveal>

            {/* Full Showroom Display — unique photo distinct from Hero & Product Categories */}
            <Reveal delay={100} className="lg:col-span-6">
              <figure className="relative rounded-2xl overflow-hidden border border-line shadow-[0_24px_60px_-20px_rgba(38,20,135,0.22)] bg-canvas group">
                <img
                  src={ASSETS.showroomFull}
                  alt="Sangla Paint & Hardware showroom stocked with paint buckets, shelves of paint tins, rollers, swatches, taps, locks, water motor, rain showers, and door handles"
                  referrerPolicy="no-referrer"
                  className="w-full h-[380px] sm:h-[440px] object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-royal-950/90 via-royal-950/45 to-transparent p-6 pt-16 text-white flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
                  <div>
                    <p className="text-base font-bold leading-tight">Complete Paint &amp; Hardware Showroom</p>
                    <p className="text-xs text-white/80 mt-0.5">Happilac Paints · Taps · Showers · Locks · Tools &amp; Steel</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleExploreCategory('paints-drums')}
                    className="self-start sm:self-auto text-xs font-semibold text-brand-gold hover:underline whitespace-nowrap"
                  >
                    View Paint Range &rarr;
                  </button>
                </figcaption>
              </figure>
            </Reveal>
          </div>
        </section>

        {/* 3. OUR PRODUCTS — 10 PREMIUM CATEGORIES on Crisp Soft-Lavender Canvas */}
        <section id="products" className="py-20 lg:py-28 bg-canvas border-t border-line">
          <div className="max-w-[1380px] mx-auto px-5 sm:px-8 space-y-14">
            <Reveal className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-semibold text-brand-green uppercase tracking-[0.12em]">
                  Our Products
                </p>
                <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-royal-950 text-balance">
                  Ten Specialized Departments Built for Every Project
                </h2>
              </div>
              <p className="text-sm text-ink-secondary max-w-sm">
                Explore each department below or search our live catalog for finishes, materials, and sizes.
              </p>
            </Reveal>

            {/* 10 Category Cards with 3D Tilt Hover */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5">
              {PRODUCT_CATEGORIES.map((cat, idx) => (
                <Reveal key={cat.id} delay={(idx % 5) * 55}>
                  <TiltCard className="h-full rounded-2xl border border-line bg-surface overflow-hidden shadow-sm hover:shadow-[0_18px_38px_-14px_rgba(38,20,135,0.22)] hover:border-royal-700/40 transition-shadow flex flex-col justify-between group">
                    <div className="relative aspect-[4/3] overflow-hidden bg-royal-50">
                      <img
                        src={cat.image}
                        alt={cat.title}
                        referrerPolicy="no-referrer"
                        style={{ objectPosition: cat.objectPosition ?? 'center center' }}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-royal-950/60 via-transparent to-transparent"
                      />
                      <span className="absolute top-3 left-3 font-mono text-[11px] font-semibold text-white bg-royal-900/85 backdrop-blur-sm px-2 py-0.5 rounded-md">
                        {cat.number}
                      </span>
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <h3 className="text-sm font-bold text-royal-950 group-hover:text-royal-800 transition-colors leading-snug">
                          {cat.title}
                        </h3>
                        <p className="text-xs text-ink-muted mt-1.5 leading-relaxed line-clamp-3">
                          {cat.description}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleExploreCategory(cat.id)}
                        className="inline-flex items-center justify-between text-xs font-semibold text-brand-green hover:text-royal-800 transition-colors pt-2.5 border-t border-line self-stretch"
                      >
                        <span>Explore More</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                      </button>
                    </div>
                  </TiltCard>
                </Reveal>
              ))}
            </div>

            {/* Interactive Catalog Explorer with Category Filter & Search */}
            <div id="catalog-explorer" className="pt-14 border-t border-line space-y-6 scroll-mt-24">
              <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
                <div>
                  <h3 className="text-2xl font-bold tracking-tight text-royal-950">
                    Featured Catalog &amp; Specifications
                  </h3>
                  <p className="text-sm text-ink-secondary mt-1">
                    Filter or search across {CATALOG_PRODUCTS.length} featured systems — click any card for details and instant WhatsApp inquiry.
                  </p>
                </div>

                <div className="relative w-full lg:w-80 shrink-0">
                  <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search paints, doors, taps, pipes..."
                    className="w-full rounded-lg bg-surface border border-line pl-10 pr-4 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-royal-800"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 overflow-x-auto pb-2">
                <button
                  type="button"
                  onClick={() => setActiveCategory('all')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    activeCategory === 'all'
                      ? 'bg-royal-800 text-white'
                      : 'bg-surface border border-line text-ink-secondary hover:border-royal-800 hover:text-royal-800'
                  }`}
                >
                  All Products ({CATALOG_PRODUCTS.length})
                </button>
                {PRODUCT_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      activeCategory === cat.id
                        ? 'bg-royal-800 text-white font-semibold'
                        : 'bg-surface border border-line text-ink-secondary hover:border-royal-800 hover:text-royal-800'
                    }`}
                  >
                    {cat.title}
                  </button>
                ))}
              </div>

              {filteredProducts.length === 0 ? (
                <div className="rounded-2xl border border-line bg-surface p-12 text-center">
                  <p className="text-base font-semibold text-royal-950">No products match your search.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCategory('all');
                      setSearchQuery('');
                    }}
                    className="mt-3 text-xs font-semibold text-brand-green hover:underline"
                  >
                    Reset filters
                  </button>
                </div>
              ) : (
                <div key={activeCategory} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-card-enter">
                  {filteredProducts.map((product) => (
                    <TiltCard
                      key={product.id}
                      className="rounded-2xl border border-line bg-surface overflow-hidden shadow-sm hover:shadow-[0_20px_42px_-16px_rgba(38,20,135,0.20)] flex flex-col justify-between group"
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedProduct(product)}
                        className="text-left flex-1 flex flex-col"
                      >
                        <div className="relative aspect-[4/3] overflow-hidden bg-royal-50">
                          <img
                            src={product.image}
                            alt={product.name}
                            referrerPolicy="no-referrer"
                            style={{ objectPosition: product.objectPosition ?? 'center center' }}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <div
                            aria-hidden="true"
                            className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-royal-950/80 to-transparent"
                          />
                          <div className="absolute bottom-3 inset-x-4 flex items-center justify-between text-[11px]">
                            <span className="font-mono text-white/90">{product.code}</span>
                            <span className="text-emerald-300 font-semibold">{product.availability}</span>
                          </div>
                        </div>

                        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                          <div>
                            <h4 className="text-base font-bold text-royal-950 group-hover:text-royal-800 transition-colors leading-snug">
                              {product.name}
                            </h4>
                            <p className="text-xs text-ink-secondary mt-1.5 leading-relaxed">
                              {product.summary}
                            </p>
                          </div>

                          <div className="flex items-center justify-between pt-3 border-t border-line text-xs">
                            <span className="text-ink-muted truncate max-w-[65%]">
                              {product.material}
                            </span>
                            <span className="font-semibold text-brand-green whitespace-nowrap">
                              View Details
                            </span>
                          </div>
                        </div>
                      </button>
                    </TiltCard>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 4. CUSTOM FABRICATION — Bold Deep Royal Indigo Contrast Band */}
        <section id="fabrication" className="relative py-20 lg:py-28 bg-gradient-to-br from-royal-950 via-royal-900 to-[#122638] text-white overflow-hidden">
          <div className="max-w-[1380px] mx-auto px-5 sm:px-8 space-y-14 relative">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <Reveal className="lg:col-span-5 space-y-6">
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-brand-gold uppercase tracking-[0.12em]">
                    Custom Fabrication
                  </p>
                  <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance">
                    From Raw Welded Steel to Signature Architectural Craft
                  </h2>
                </div>

                <p className="text-base text-white/80 leading-relaxed">
                  Every custom gate, iron entrance door, structural frame, safety grill, and wire rack is fabricated to your exact measurements. Drag the slider to compare bare structural welding against the finished steel door.
                </p>

                <div className="space-y-3 text-sm text-white/90 pt-1">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-xs text-brand-gold font-semibold">01.</span>
                    <span>Custom iron entrance doors &amp; geometric laser-cut panels</span>
                  </div>
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-xs text-brand-gold font-semibold">02.</span>
                    <span>Heavy-duty sliding gates, railings &amp; window security grills</span>
                  </div>
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-xs text-brand-gold font-semibold">03.</span>
                    <span>Made-to-measure refrigerator wire racks &amp; industrial shelving</span>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => openQuoteModal('Custom Iron Entrance Door')}
                    className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-lg btn-brand-green text-sm font-semibold"
                  >
                    Request Custom Design
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </Reveal>

              <Reveal delay={100} className="lg:col-span-7 space-y-3">
                <BeforeAfterSlider
                  beforeSrc={ASSETS.fabRawFrame}
                  afterSrc={ASSETS.ironDoors}
                  beforeLabel="Before · Raw Welded Frame"
                  afterLabel="After · Finished Steel Door"
                />
                <p className="text-xs text-white/65 text-center">
                  Drag left or right to compare raw workshop welding against the completed architectural finish.
                </p>
              </Reveal>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  number: '01',
                  title: 'Precision Welding Workshop',
                  caption: 'Heavy square-section iron welding with smooth ground joints and anti-rust priming.',
                },
                {
                  number: '02',
                  title: 'Custom Wire & Steel Racks',
                  caption: 'Reinforced PVC-coated and stainless-steel 304 fridge shelves built for any model.',
                },
                {
                  number: '03',
                  title: 'Raw Material Cutting',
                  caption: 'Direct warehouse stock of brushed steel sheets, square iron tubes, and GI pipes.',
                },
              ].map((card, i) => (
                <Reveal key={card.title} delay={i * 75}>
                  <div className="glass-dark-card rounded-2xl p-6 h-full flex flex-col justify-between gap-4 hover:border-brand-gold/45 transition-colors">
                    <span className="font-mono text-xs font-semibold tracking-[0.14em] text-brand-gold">
                      {card.number}
                    </span>
                    <div>
                      <h3 className="text-base font-semibold text-white">{card.title}</h3>
                      <p className="text-xs text-white/75 mt-1.5 leading-relaxed">{card.caption}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
          <div className="absolute bottom-0 inset-x-0 h-[4px] shop-accent-stripe" aria-hidden="true" />
        </section>

        {/* 5. PRODUCT GALLERY — Clean Pure White */}
        <section id="gallery" className="py-20 lg:py-28 bg-surface">
          <div className="max-w-[1380px] mx-auto px-5 sm:px-8 space-y-10">
            <Reveal className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-brand-green uppercase tracking-[0.12em]">
                  Product Gallery
                </p>
                <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-royal-950">
                  Visual Showcase Across Every Department
                </h2>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {galleryCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setGalleryFilter(cat)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                      galleryFilter === cat
                        ? 'bg-royal-800 text-white'
                        : 'bg-canvas border border-line text-ink-secondary hover:border-royal-800 hover:text-royal-800'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </Reveal>

            <div key={galleryFilter} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-card-enter">
              {visibleGallery.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="relative aspect-[4/3] rounded-xl overflow-hidden border border-line bg-royal-50 group text-left shadow-sm"
                >
                  <img
                    src={photo.src}
                    alt={photo.title}
                    referrerPolicy="no-referrer"
                    style={{ objectPosition: photo.objectPosition ?? 'center center' }}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-royal-950/90 via-royal-950/20 to-transparent opacity-85 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4">
                    <span className="text-[11px] font-semibold text-brand-gold">{photo.category}</span>
                    <span className="text-sm font-semibold text-white leading-snug mt-0.5">
                      {photo.title}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 6. WHY CHOOSE US — Soft Lavender Canvas */}
        <section className="py-20 lg:py-28 bg-canvas border-t border-line">
          <div className="max-w-[1380px] mx-auto px-5 sm:px-8 space-y-12">
            <Reveal className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold text-brand-green uppercase tracking-[0.12em]">
                Why Choose Us
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-royal-950 text-balance">
                Built on Variety, Quality Materials &amp; Trusted Craftsmanship
              </h2>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
              {WHY_CHOOSE_ITEMS.map((item, idx) => (
                <Reveal
                  key={item.number}
                  delay={(idx % 3) * 65}
                  className="border-t-2 border-royal-800/15 hover:border-brand-green transition-colors pt-6 space-y-2.5"
                >
                  <p className="font-mono text-xs font-bold text-royal-800">{item.number}.</p>
                  <h3 className="text-lg font-bold text-royal-950">{item.title}</h3>
                  <p className="text-sm text-ink-secondary leading-relaxed">{item.description}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* 6B. CUSTOMER REVIEW SUMMARY + AUTO-SCROLLING REVIEW MARQUEE */}
        <section id="reviews" className="py-16 lg:py-24 bg-surface border-t border-line overflow-hidden">
          <div className="max-w-[1380px] mx-auto px-5 sm:px-8 space-y-10">
            <Reveal className="rounded-2xl border border-line bg-canvas p-7 sm:p-9">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-4 space-y-2">
                  <p className="text-xs font-semibold text-brand-green uppercase tracking-[0.12em]">
                    Customer Feedback
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-royal-950">
                    Review summary
                  </h2>
                  <div className="flex flex-wrap items-center gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => setReviewModalOpen(true)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg btn-brand-green text-xs font-semibold whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Review
                    </button>
                    <a
                      href={mapsExternalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-royal-800/25 bg-white hover:border-royal-800 text-xs font-semibold text-royal-950 transition-colors whitespace-nowrap"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-royal-800" />
                      Google Maps
                    </a>
                  </div>
                </div>

                {/* Star Distribution Bars matching Google review screenshot */}
                <div className="lg:col-span-5 space-y-2.5">
                  {REVIEW_SUMMARY.bars.map((row) => (
                    <div key={row.stars} className="flex items-center gap-3.5">
                      <span className="w-3 text-sm font-medium text-ink-secondary tabular-nums">
                        {row.stars}
                      </span>
                      <div className="flex-1 h-2.5 rounded-full bg-black/[0.08] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#f5b400]"
                          style={{ width: `${row.widthPct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Overall Score */}
                <div className="lg:col-span-3 flex lg:flex-col items-center justify-between lg:justify-center gap-2 lg:text-center border-t lg:border-t-0 lg:border-l border-line pt-5 lg:pt-0 lg:pl-6">
                  <p className="font-display text-5xl sm:text-6xl font-bold text-royal-950 tabular-nums leading-none">
                    {REVIEW_SUMMARY.rating.toFixed(1)}
                  </p>
                  <div className="space-y-1 text-right lg:text-center">
                    <div className="flex items-center gap-0.5 justify-end lg:justify-center" aria-label="4 out of 5 stars">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className={`w-4 h-4 ${
                            n <= Math.floor(REVIEW_SUMMARY.rating)
                              ? 'fill-[#f5b400] text-[#f5b400]'
                              : 'fill-black/10 text-black/10'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-sm font-semibold text-[#006978] tabular-nums">
                      {REVIEW_SUMMARY.totalReviews} reviews
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>

            {/* Single-Line Infinite Auto-Scrolling Reviews Track */}
            <div className="review-marquee-wrap relative -mx-5 sm:-mx-8 px-5 sm:px-8 overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-12 sm:w-20 bg-gradient-to-r from-surface to-transparent z-10"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 w-12 sm:w-20 bg-gradient-to-l from-surface to-transparent z-10"
              />

              <div className="flex gap-5 w-max animate-review-marquee py-2">
                {[...reviews, ...reviews].map((rev, idx) => (
                  <article
                    key={`${rev.id}-${idx}`}
                    className="w-[310px] sm:w-[350px] shrink-0 rounded-2xl border border-line bg-canvas p-5 flex flex-col justify-between gap-4 shadow-sm"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-0.5" aria-label={`${rev.rating} out of 5 stars`}>
                          {[1, 2, 3, 4, 5].map((n) => (
                            <Star
                              key={n}
                              className={`w-3.5 h-3.5 ${
                                n <= rev.rating
                                  ? 'fill-[#f5b400] text-[#f5b400]'
                                  : 'fill-black/10 text-black/10'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-[11px] font-medium text-brand-green">
                          {rev.category}
                        </span>
                      </div>

                      <p className="text-sm text-ink-secondary leading-relaxed">
                        &ldquo;{rev.text}&rdquo;
                      </p>
                    </div>

                    <div className="pt-3 border-t border-line flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-royal-950 truncate">{rev.author}</span>
                      <span className="text-ink-muted shrink-0">
                        {rev.isSample ? 'Store highlight' : 'Customer review'}
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 6C. HELPFUL CUSTOMER FAQ */}
        <section id="faq" className="py-16 lg:py-20 bg-surface border-t border-line">
          <div className="max-w-[1380px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <Reveal className="lg:col-span-4 space-y-2">
              <p className="text-xs font-semibold text-brand-green uppercase tracking-[0.12em]">
                Helpful Info
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-royal-950 text-balance">
                Frequently Asked Questions
              </h2>
              <p className="text-sm text-ink-secondary leading-relaxed">
                Quick answers about Happilac Paints, custom fabrication orders, hardware variety, and how to reach us in Hajiabad, Faisalabad.
              </p>
            </Reveal>

            <div className="lg:col-span-8 divide-y divide-line border-t border-b border-line">
              {STORE_FAQS.map((item, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={item.q} className="py-5">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full flex items-center justify-between gap-4 text-left"
                    >
                      <span className="text-sm sm:text-base font-semibold text-royal-950">
                        {item.q}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-royal-800 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-brand-green' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="text-sm text-ink-secondary leading-relaxed mt-3 pr-8 animate-faq-enter">
                        {item.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 7. CONTACT US — Clean Pure White + Royal Indigo Accents */}
        <section id="contact" className="py-20 lg:py-28 bg-canvas border-t border-line">
          <div className="max-w-[1380px] mx-auto px-5 sm:px-8 space-y-12">
            <Reveal className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-semibold text-brand-green uppercase tracking-[0.12em]">
                  Contact Us
                </p>
                <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-royal-950">
                  Visit Our Store or Request an Estimate
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-line bg-surface hover:border-royal-800 text-xs font-semibold text-royal-900 transition-colors self-start md:self-auto whitespace-nowrap"
              >
                <Pencil className="w-3.5 h-3.5 text-brand-green" />
                Edit Store Details
              </button>
            </Reveal>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-6 space-y-5 flex flex-col">
                <div className="rounded-2xl border border-line bg-surface p-6 space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-ink-muted flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-royal-800" />
                        Phone Number
                      </p>
                      <a
                        href={`tel:${storeProfile.phone.replace(/[^\d+]/g, '')}`}
                        className="font-mono text-royal-950 hover:text-brand-green font-semibold tabular-nums inline-block transition-colors"
                      >
                        {storeProfile.phone}
                      </a>
                    </div>

                    <div className="space-y-1">
                      <p className="text-xs font-medium text-ink-muted flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-royal-800" />
                        Email
                      </p>
                      <p className="text-royal-950 font-semibold break-all">{storeProfile.email}</p>
                    </div>

                    <div className="space-y-1">
                      <p className="text-xs font-medium text-ink-muted flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-royal-800" />
                        Shop Address
                      </p>
                      <p className="text-royal-950 font-semibold">{storeProfile.address}</p>
                      <p className="text-xs text-ink-muted">{storeProfile.cityRegion}</p>
                    </div>

                    <div className="space-y-1">
                      <p className="text-xs font-medium text-ink-muted flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-royal-800" />
                        Business Hours
                      </p>
                      <p className="text-royal-950 font-semibold text-xs leading-relaxed">
                        {storeProfile.hoursWeekdays}
                      </p>
                      <p className="text-xs text-ink-muted">{storeProfile.hoursSunday}</p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-line flex flex-wrap gap-2.5">
                    <a
                      href={generalWaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 min-w-[165px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg btn-brand-green text-sm font-semibold"
                    >
                      <MessageCircle className="w-4 h-4" />
                      WhatsApp
                    </a>
                    <a
                      href={`tel:${storeProfile.phone.replace(/[^\d+]/g, '')}`}
                      className="flex-1 min-w-[165px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg border border-royal-800/25 bg-royal-50 hover:bg-royal-100 text-royal-950 text-sm font-semibold transition-colors whitespace-nowrap"
                    >
                      <Phone className="w-4 h-4 text-royal-800" />
                      Call Now
                    </a>
                    <a
                      href={mapsExternalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg btn-royal text-sm font-semibold whitespace-nowrap"
                    >
                      <ExternalLink className="w-4 h-4" />
                      Maps
                    </a>
                  </div>
                </div>

                <div className="rounded-2xl overflow-hidden border border-line bg-canvas flex-1 min-h-[260px]">
                  <iframe
                    title="Shop Location on Google Maps"
                    src={mapsEmbedUrl}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="w-full h-full min-h-[260px] border-0"
                  />
                </div>
              </div>

              {/* Validated Contact Form */}
              <div className="lg:col-span-6 rounded-2xl border border-line bg-surface shadow-[0_20px_50px_-24px_rgba(38,20,135,0.18)] p-6 sm:p-8 flex flex-col justify-between">
                {contactSent ? (
                  <div className="my-auto py-10 text-center space-y-4">
                    <CheckCircle2 className="w-12 h-12 text-brand-green mx-auto" />
                    <h3 className="text-2xl font-bold text-royal-950">Message Sent</h3>
                    <p className="text-sm text-ink-secondary max-w-sm mx-auto">
                      Thank you, {contactName}. We will respond promptly regarding your inquiry.
                    </p>
                    <div className="flex flex-wrap justify-center gap-3 pt-2">
                      <a
                        href={buildWhatsAppUrl(
                          storeProfile.whatsappNumber,
                          `Hello ${storeProfile.storeName}, Name: ${contactName}, Phone: ${contactPhone}. ${contactMessage}`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg btn-brand-green text-sm font-semibold"
                      >
                        <MessageCircle className="w-4 h-4" />
                        Send via WhatsApp
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          setContactSent(false);
                          setContactName('');
                          setContactPhone('');
                          setContactEmail('');
                          setContactMessage('');
                        }}
                        className="px-5 py-2.5 rounded-lg border border-line text-sm font-medium text-ink hover:bg-canvas"
                      >
                        Send Another
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="space-y-4 flex-1 flex flex-col justify-between">
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-xl font-bold text-royal-950">Send Us a Message</h3>
                        <p className="text-xs text-ink-muted mt-1">
                          Ask about paint drum pricing, hardware designs, steel stock, or custom ironwork.
                        </p>
                      </div>

                      {contactError && (
                        <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
                          {contactError}
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-medium text-ink-secondary">Full Name *</label>
                          <input
                            type="text"
                            value={contactName}
                            onChange={(e) => setContactName(e.target.value)}
                            placeholder="Your name"
                            className="w-full rounded-lg bg-canvas border border-line px-3.5 py-3 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-royal-800"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-medium text-ink-secondary">Phone Number *</label>
                          <input
                            type="tel"
                            value={contactPhone}
                            onChange={(e) => setContactPhone(e.target.value)}
                            placeholder="+XX XXX XXXXXXX"
                            className="w-full rounded-lg bg-canvas border border-line px-3.5 py-3 text-sm font-mono text-ink placeholder:text-ink-muted focus:outline-none focus:border-royal-800"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-ink-secondary">Email (optional)</label>
                        <input
                          type="email"
                          value={contactEmail}
                          onChange={(e) => setContactEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="w-full rounded-lg bg-canvas border border-line px-3.5 py-3 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-royal-800"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-ink-secondary">Message *</label>
                        <textarea
                          rows={5}
                          value={contactMessage}
                          onChange={(e) => setContactMessage(e.target.value)}
                          placeholder="Tell us what products, paint shades, or custom steel dimensions you need..."
                          className="w-full rounded-lg bg-canvas border border-line px-3.5 py-3 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-royal-800 resize-none"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3.5 rounded-lg btn-brand-green text-sm font-semibold mt-2"
                    >
                      Send Inquiry
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Deep Royal Indigo Footer matching the Signboard */}
      <footer className="bg-royal-950 text-white relative">
        <div className="h-[4px] w-full shop-accent-stripe" aria-hidden="true" />
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8 py-14 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-5 space-y-3">
              <div className="flex items-center gap-4">
                <img
                  src={ASSETS.logo}
                  alt="Wooden paintbrush painting a glossy green and gold stroke"
                  referrerPolicy="no-referrer"
                  className="w-20 h-20 object-contain shrink-0 brand-brush-blend drop-shadow-[0_8px_18px_rgba(0,0,0,0.45)]"
                />
                <span
                  className="w-[2px] h-14 bg-gradient-to-b from-brand-gold via-brand-green-soft to-brand-gold/25 shrink-0"
                  aria-hidden="true"
                />
                <div className="space-y-1 min-w-0">
                  {storeProfile.storeName.toLowerCase() === 'sangla paint & hardware store' ? (
                    <div className="flex flex-col leading-none">
                      <p className="font-display font-extrabold text-2xl sm:text-[28px] tracking-[0.2em] uppercase bg-gradient-to-b from-white via-[#fff5c7] to-[#f5c518] bg-clip-text text-transparent">
                        Sangla
                      </p>
                      <div className="flex items-center gap-1.5 my-[5px]" aria-hidden="true">
                        <span className="h-[2px] w-8 rounded-full bg-brand-green-soft" />
                        <span className="w-[5px] h-[5px] rotate-45 bg-brand-gold shrink-0" />
                        <span className="h-[1.5px] flex-1 bg-gradient-to-r from-brand-gold via-brand-gold/60 to-transparent" />
                      </div>
                      <p className="font-sans text-[10.5px] tracking-[0.19em] uppercase text-white/90 flex items-center gap-1.5">
                        <span className="font-bold text-white">Paint</span>
                        <span className="font-bold text-emerald-300">&amp;</span>
                        <span className="font-semibold text-white/85">Hardware Store</span>
                      </p>
                    </div>
                  ) : (
                    <p className="font-display text-xl sm:text-2xl font-bold leading-tight tracking-tight text-white">
                      {storeProfile.storeName}
                    </p>
                  )}
                  <p className="font-urdu text-brand-gold text-base leading-none pt-1.5">
                    سانگلہ پینٹ اینڈ ہارڈ ویئر
                  </p>
                </div>
              </div>
              <p className="text-sm text-white/70 max-w-sm leading-relaxed">
                {storeProfile.tagline}
              </p>
              <div className="flex items-center gap-3 pt-2">
                <a
                  href={generalWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  className="w-9 h-9 rounded-lg bg-white/10 hover:bg-brand-green flex items-center justify-center text-white transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                </a>
                <a
                  href="#contact"
                  aria-label="Instagram"
                  className="w-9 h-9 rounded-lg bg-white/10 hover:bg-brand-green flex items-center justify-center text-white transition-colors"
                >
                  <Instagram className="w-4 h-4" />
                </a>
                <a
                  href="#contact"
                  aria-label="Facebook"
                  className="w-9 h-9 rounded-lg bg-white/10 hover:bg-brand-green flex items-center justify-center text-white transition-colors"
                >
                  <Facebook className="w-4 h-4" />
                </a>
              </div>
            </div>

            <div className="md:col-span-3 space-y-2.5 text-sm">
              <p className="font-semibold text-white">Navigation</p>
              <div className="flex flex-col gap-2 text-white/70">
                <a href="#home" className="hover:text-brand-gold transition-colors">Home</a>
                <a href="#about" className="hover:text-brand-gold transition-colors">About Us</a>
                <a href="#products" className="hover:text-brand-gold transition-colors">Our Products</a>
                <a href="#fabrication" className="hover:text-brand-gold transition-colors">Custom Fabrication</a>
                <a href="#gallery" className="hover:text-brand-gold transition-colors">Gallery</a>
                <a href="#contact" className="hover:text-brand-gold transition-colors">Contact Us</a>
              </div>
            </div>

            <div className="md:col-span-4 space-y-2.5 text-sm">
              <p className="font-semibold text-white">Store Contact</p>
              <p className="text-white/75">{storeProfile.address}, {storeProfile.cityRegion}</p>
              <a
                href={`tel:${storeProfile.phone.replace(/[^\d+]/g, '')}`}
                className="text-white/75 hover:text-brand-gold font-mono tabular-nums inline-block transition-colors"
              >
                {storeProfile.phone}
              </a>
              <p className="text-white/75">{storeProfile.hoursWeekdays}</p>
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="text-xs font-semibold text-brand-gold hover:underline pt-1"
              >
                Edit store details
              </button>
            </div>
          </div>

          <div className="pt-8 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/55">
            <p>&copy; {new Date().getFullYear()} {storeProfile.storeName}. All rights reserved.</p>
            <p>Authorized Happilac Paints · Hardware · Steel · Custom Fabrication</p>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Quick Button */}
      <a
        href={generalWaUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed bottom-6 right-6 z-40 w-13 h-13 rounded-full btn-brand-green shadow-2xl flex items-center justify-center"
      >
        <MessageCircle className="w-6 h-6" />
      </a>

      {/* Modals */}
      <ProductDetailModal
        product={selectedProduct}
        storeProfile={storeProfile}
        onClose={() => setSelectedProduct(null)}
        onRequestQuote={(productName, finish) =>
          openQuoteModal(`${productName}${finish ? ` (${finish})` : ''}`)
        }
      />

      <CustomQuoteModal
        open={quoteOpen}
        initialProject={quoteProject}
        storeProfile={storeProfile}
        onClose={() => setQuoteOpen(false)}
      />

      <StoreSettingsModal
        open={settingsOpen}
        profile={storeProfile}
        onClose={() => setSettingsOpen(false)}
        onSave={setStoreProfile}
      />

      {/* Gallery Fullscreen Lightbox */}
      {lightboxIndex !== null && visibleGallery[lightboxIndex] && (
        <div
          className="fixed inset-0 z-50 bg-royal-950/92 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxIndex(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label="Close lightbox"
            className="absolute top-5 right-5 p-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white"
          >
            <X className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIndex(
                (lightboxIndex - 1 + visibleGallery.length) % visibleGallery.length
              );
            }}
            aria-label="Previous image"
            className="absolute left-4 sm:left-8 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div
            key={lightboxIndex}
            className="max-w-4xl w-full flex flex-col items-center gap-3 animate-modal-enter"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={visibleGallery[lightboxIndex].src}
              alt={visibleGallery[lightboxIndex].title}
              referrerPolicy="no-referrer"
              className="max-h-[78vh] w-auto rounded-xl border border-white/15 object-contain"
            />
            <div className="text-center">
              <p className="text-xs font-semibold text-brand-gold">
                {visibleGallery[lightboxIndex].category} · {lightboxIndex + 1} / {visibleGallery.length}
              </p>
              <p className="text-base font-semibold text-white mt-0.5">
                {visibleGallery[lightboxIndex].title}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIndex((lightboxIndex + 1) % visibleGallery.length);
            }}
            aria-label="Next image"
            className="absolute right-4 sm:right-8 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Add Real Customer Review Modal */}
      {reviewModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-royal-950/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setReviewModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-line bg-surface shadow-2xl p-6 space-y-5 animate-modal-enter"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold text-royal-950">Add Customer Review</h3>
                <p className="text-xs text-ink-muted mt-0.5">
                  Paste a real review to display it in the scrolling line.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReviewModalOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-ink-muted hover:bg-canvas hover:text-royal-950"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {newReviewError && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                {newReviewError}
              </div>
            )}

            <form onSubmit={handleAddReview} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-ink-secondary">Reviewer Name *</label>
                <input
                  type="text"
                  value={newReviewAuthor}
                  onChange={(e) => setNewReviewAuthor(e.target.value)}
                  placeholder="Enter customer name"
                  className="w-full rounded-lg bg-canvas border border-line px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-royal-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-ink-secondary">Category / Item</label>
                  <input
                    type="text"
                    value={newReviewCategory}
                    onChange={(e) => setNewReviewCategory(e.target.value)}
                    placeholder="e.g. Happilac Paints"
                    className="w-full rounded-lg bg-canvas border border-line px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-royal-800"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-ink-secondary">Rating</label>
                  <select
                    value={newReviewRating}
                    onChange={(e) => setNewReviewRating(Number(e.target.value))}
                    className="w-full rounded-lg bg-canvas border border-line px-3 py-2.5 text-sm text-ink focus:outline-none focus:border-royal-800"
                  >
                    <option value={5}>5 Stars</option>
                    <option value={4}>4 Stars</option>
                    <option value={3}>3 Stars</option>
                    <option value={2}>2 Stars</option>
                    <option value={1}>1 Star</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-ink-secondary">Review Text *</label>
                <textarea
                  rows={3}
                  value={newReviewText}
                  onChange={(e) => setNewReviewText(e.target.value)}
                  placeholder="Write or paste the review here..."
                  className="w-full rounded-lg bg-canvas border border-line px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-royal-800 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setReviewModalOpen(false)}
                  className="px-4 py-2.5 rounded-lg border border-line text-xs font-semibold text-ink hover:bg-canvas"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg btn-brand-green text-xs font-semibold"
                >
                  Save to Marquee
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
