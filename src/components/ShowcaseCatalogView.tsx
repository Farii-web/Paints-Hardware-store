import { useMemo, useState } from 'react';
import { Minus, Pencil, Plus, ShoppingBag } from 'lucide-react';
import { CategoryId, InventoryItem } from '../types/store';
import { getProductImageMeta, PRODUCT_IMAGES } from '../data/productMedia';
import { formatPKR, getStockLabel, getStockState } from '../utils/format';

interface ShowcaseCatalogViewProps {
  mode: 'taps' | 'doors';
  inventory: InventoryItem[];
  onAddItem: (category: CategoryId) => void;
  onEditItem: (item: InventoryItem) => void;
  onAdjustStock: (id: string, delta: number) => void;
  onQuickSell: (item: InventoryItem) => void;
}

function getFinishSwatch(finish = ''): string {
  const f = finish.toLowerCase();
  if (f.includes('rose gold')) return '#b76e79';
  if (f.includes('gold') || f.includes('brass')) return '#c29b45';
  if (f.includes('black')) return '#1e242b';
  if (f.includes('nickel') || f.includes('satin')) return '#9aa3ad';
  if (f.includes('stainless') || f.includes('chrome') || f.includes('silver')) return '#cbd5e1';
  return '#64748b';
}

export function ShowcaseCatalogView({
  mode,
  inventory,
  onAddItem,
  onEditItem,
  onAdjustStock,
  onQuickSell,
}: ShowcaseCatalogViewProps) {
  const categoryId: CategoryId = mode === 'taps' ? 'taps-showers' : 'doors-locks';
  const [selectedSub, setSelectedSub] = useState<string>('All');
  const [selectedFinish, setSelectedFinish] = useState<string>('All');

  const items = useMemo(
    () => inventory.filter((i) => i.category === categoryId),
    [inventory, categoryId]
  );

  const subCategories = useMemo(() => {
    const set = new Set<string>(items.map((i) => i.subCategory));
    return ['All', ...Array.from(set)];
  }, [items]);

  const finishes = useMemo(() => {
    const set = new Set<string>(items.map((i) => i.finish).filter(Boolean) as string[]);
    return ['All', ...Array.from(set)];
  }, [items]);

  const visibleItems = useMemo(() => {
    return items.filter((item) => {
      if (selectedSub !== 'All' && item.subCategory !== selectedSub) return false;
      if (selectedFinish !== 'All' && item.finish !== selectedFinish) return false;
      return true;
    });
  }, [items, selectedSub, selectedFinish]);

  const isTaps = mode === 'taps';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between border-b border-line pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-baseline gap-x-3">
            <h1 className="text-2xl font-bold tracking-tight text-ink">
              {isTaps ? 'Taps & Fancy Showers Showroom' : 'Door Kundiya, Locks & Stands'}
            </h1>
            <span className="font-urdu text-brand-800 text-base">
              {isTaps ? 'ہر ڈیزائن کی ٹوٹیاں اور شاور' : 'دروازے کی کنڈیاں، ہینڈل اور اسٹینڈ'}
            </span>
          </div>
          <p className="text-sm text-ink-muted">
            {isTaps
              ? 'Every design of tuti: classic bib cocks, waterfall basin mixers, rose gold tall taps, swan-neck sink taps, fancy rain showers, and Muslim showers.'
              : 'Darwazy ki kundiya, hydraulic door closers & stands, magnetic floor stoppers, showroom handles, and mortise lock sets.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onAddItem(categoryId)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-brand-800 hover:bg-brand-900 text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          {isTaps ? 'Add Tap / Shower' : 'Add Door Hardware'}
        </button>
      </div>

      {/* Studio Banner Row */}
      {isTaps ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative h-56 rounded-2xl overflow-hidden border border-line bg-slate-900">
            <img
              src={PRODUCT_IMAGES.taps}
              alt="Designer basin mixers, rose gold pillar tap, swan-neck sink tap, and brass bib cocks"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-5 pt-12 text-white">
              <p className="text-xs text-white/80">Har Design ki Tutiya</p>
              <h2 className="text-lg font-semibold leading-tight">Basin, Sink &amp; Bib Cock Mixers</h2>
            </div>
          </div>
          <div className="relative h-56 rounded-2xl overflow-hidden border border-line bg-slate-900">
            <img
              src={PRODUCT_IMAGES.showers}
              alt="Matte black overhead rain shower, brushed gold concealed shower, and stainless Muslim shower"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-5 pt-12 text-white">
              <p className="text-xs text-white/80">Modern Sanitary Fittings</p>
              <h2 className="text-lg font-semibold leading-tight">Fancy Rain &amp; Muslim Showers</h2>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative h-56 rounded-2xl overflow-hidden border border-line bg-slate-900">
            <img
              src={PRODUCT_IMAGES.doorsHardware}
              alt="Door kundiya latches, hydraulic door closer stand, magnetic stopper, kick-down holder and mortise lock"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-5 pt-12 text-white">
              <p className="text-xs text-white/80">Darwazy ki Kundiya &amp; Stands</p>
              <h2 className="text-lg font-semibold leading-tight">Latches, Door Closers &amp; Floor Stoppers</h2>
            </div>
          </div>
          <div className="relative h-56 rounded-2xl overflow-hidden border border-line bg-slate-900">
            <img
              src={PRODUCT_IMAGES.shopInterior}
              alt="Sangla Paint & Hardware Store actual interior showroom wall displaying door handles"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-5 pt-12 text-white">
              <p className="text-xs text-white/80">In-Store Display Photo</p>
              <h2 className="text-lg font-semibold leading-tight">Sangla Signature Handle Wall</h2>
            </div>
          </div>
        </div>
      )}

      {/* Sub-category & Finish Filter Bars */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {subCategories.map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => setSelectedSub(sub)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                selectedSub === sub
                  ? 'bg-brand-800 text-white'
                  : 'bg-surface border border-line text-ink-secondary hover:bg-canvas hover:text-ink'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label className="text-xs text-ink-muted whitespace-nowrap">Finish</label>
          <select
            value={selectedFinish}
            onChange={(e) => setSelectedFinish(e.target.value)}
            className="rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink focus:outline-none focus:border-brand-800"
          >
            {finishes.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Real-Photo Design Catalog Grid */}
      {visibleItems.length === 0 ? (
        <div className="rounded-xl border border-line bg-surface p-12 text-center">
          <p className="text-sm font-medium text-ink">No designs match the selected filter.</p>
          <button
            type="button"
            onClick={() => {
              setSelectedSub('All');
              setSelectedFinish('All');
            }}
            className="mt-3 text-xs font-medium text-brand-800 hover:underline"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleItems.map((item) => {
            const state = getStockState(item);
            const swatch = getFinishSwatch(item.finish);
            const media = getProductImageMeta(item);
            return (
              <article
                key={item.id}
                className="rounded-2xl border border-line bg-surface overflow-hidden flex flex-col justify-between group hover:border-brand-700 transition-colors"
              >
                {/* Real Studio Product Photo */}
                <div className="relative h-48 bg-slate-100 overflow-hidden">
                  <img
                    src={media.src}
                    alt={media.alt}
                    referrerPolicy="no-referrer"
                    style={{ objectPosition: media.objectPosition }}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent p-3 pt-10 flex items-end justify-between text-white">
                    <span className="text-[11px] font-mono opacity-95">{item.sku}</span>
                    <span
                      className={`text-[11px] font-semibold ${
                        state === 'out'
                          ? 'text-red-300'
                          : state === 'low'
                          ? 'text-amber-300'
                          : 'text-emerald-300'
                      }`}
                    >
                      {getStockLabel(state)}
                    </span>
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="text-[11px] text-ink-muted">
                      {item.subCategory} · {item.brand}
                    </div>
                    <h3 className="text-sm font-semibold text-ink leading-snug">{item.name}</h3>
                    {item.urduHint && (
                      <p className="font-urdu text-xs text-brand-800 leading-none py-0.5">
                        {item.urduHint}
                      </p>
                    )}
                    <div className="flex items-center gap-2 text-xs text-ink-secondary pt-1">
                      <span
                        className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                        style={{ backgroundColor: swatch }}
                        aria-hidden="true"
                      />
                      <span className="truncate">{item.finish ?? 'Standard'}</span>
                      {item.spec && (
                        <>
                          <span aria-hidden="true" className="text-ink-muted">·</span>
                          <span className="truncate">{item.spec}</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-line-subtle flex items-center justify-between gap-2">
                    <div className="tabular-nums">
                      <p className="text-base font-mono font-semibold text-ink">
                        {formatPKR(item.salePrice)}
                      </p>
                      <p className="text-[11px] text-ink-muted">per {item.unit}</p>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onAdjustStock(item.id, -1)}
                        disabled={item.stock <= 0}
                        aria-label={`Decrease stock for ${item.name}`}
                        className="w-7 h-7 rounded-md border border-line hover:bg-canvas disabled:opacity-35 flex items-center justify-center text-ink-secondary"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center font-mono text-xs font-semibold tabular-nums">
                        {item.stock}
                      </span>
                      <button
                        type="button"
                        onClick={() => onAdjustStock(item.id, 1)}
                        aria-label={`Increase stock for ${item.name}`}
                        className="w-7 h-7 rounded-md border border-line hover:bg-canvas flex items-center justify-center text-ink-secondary"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onQuickSell(item)}
                      disabled={item.stock <= 0}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-brand-800 hover:bg-brand-900 disabled:bg-line disabled:text-ink-muted text-white text-xs font-medium transition-colors"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      Sell Now
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditItem(item)}
                      aria-label={`Edit ${item.name}`}
                      className="px-3 py-2 rounded-lg border border-line hover:bg-canvas text-ink-secondary text-xs font-medium transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
