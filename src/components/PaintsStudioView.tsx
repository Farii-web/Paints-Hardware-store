import { useMemo, useState } from 'react';
import { Minus, Pencil, Plus, ShoppingBag } from 'lucide-react';
import { InventoryItem } from '../types/store';
import { getProductImageMeta, PAINT_SHADES, PRODUCT_IMAGES, PaintShade } from '../data/productMedia';
import { formatPKR, getStockLabel, getStockState } from '../utils/format';

interface PaintsStudioViewProps {
  inventory: InventoryItem[];
  onAddPaint: () => void;
  onEditItem: (item: InventoryItem) => void;
  onAdjustStock: (id: string, delta: number) => void;
  onQuickSell: (item: InventoryItem) => void;
}

export function PaintsStudioView({
  inventory,
  onAddPaint,
  onEditItem,
  onAdjustStock,
  onQuickSell,
}: PaintsStudioViewProps) {
  const [selectedShade, setSelectedShade] = useState<PaintShade>(PAINT_SHADES[0]);
  const [roomLength, setRoomLength] = useState('14');
  const [roomWidth, setRoomWidth] = useState('12');
  const [wallHeight, setWallHeight] = useState('10');
  const [coats, setCoats] = useState('2');
  const [paintType, setPaintType] = useState<'emulsion' | 'weather'>('emulsion');
  const [subFilter, setSubFilter] = useState('All');

  const paintItems = useMemo(
    () => inventory.filter((i) => i.category === 'paints'),
    [inventory]
  );

  const subCategories = useMemo(() => {
    return ['All', ...Array.from(new Set(paintItems.map((i) => i.subCategory)))];
  }, [paintItems]);

  const visibleItems = useMemo(
    () => paintItems.filter((i) => subFilter === 'All' || i.subCategory === subFilter),
    [paintItems, subFilter]
  );

  const metrics = useMemo(() => {
    const totalUnits = paintItems.reduce((s, i) => s + i.stock, 0);
    const totalValue = paintItems.reduce((s, i) => s + i.stock * i.salePrice, 0);
    return { totalUnits, totalValue, skuCount: paintItems.length };
  }, [paintItems]);

  const coverage = useMemo(() => {
    const l = Math.max(4, Number(roomLength) || 0);
    const w = Math.max(4, Number(roomWidth) || 0);
    const h = Math.max(6, Number(wallHeight) || 0);
    const c = Math.max(1, Math.min(4, Number(coats) || 2));
    // Wall perimeter * height minus ~15% for doors/windows
    const grossArea = 2 * (l + w) * h * 0.85;
    const totalCoverageSqFt = grossArea * c;
    // Standard coverage: ~130 sq.ft per Litre for emulsion, ~110 for weather shield
    const sqFtPerLitre = paintType === 'emulsion' ? 130 : 110;
    const litresNeeded = totalCoverageSqFt / sqFtPerLitre;
    const gallonsNeeded = Math.max(1, Math.ceil(litresNeeded / 3.64));
    const drumsNeeded = Math.max(1, Math.ceil(litresNeeded / 16));

    const emulsionRate =
      paintItems.find((i) => i.name.toLowerCase().includes('emulsion'))?.salePrice ?? 3850;
    const weatherRate =
      paintItems.find((i) => i.name.toLowerCase().includes('weather'))?.salePrice ?? 15900;

    const estimatedCost =
      paintType === 'emulsion' ? gallonsNeeded * emulsionRate : drumsNeeded * weatherRate;

    return {
      wallArea: Math.round(grossArea),
      litresNeeded: litresNeeded.toFixed(1),
      packLabel:
        paintType === 'emulsion'
          ? `${gallonsNeeded} Gallon${gallonsNeeded > 1 ? 's' : ''} (3.64L)`
          : `${drumsNeeded} Drum${drumsNeeded > 1 ? 's' : ''} (16L)`,
      estimatedCost,
    };
  }, [roomLength, roomWidth, wallHeight, coats, paintType, paintItems]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between border-b border-line pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-baseline gap-x-3">
            <h1 className="text-2xl font-bold tracking-tight text-ink">
              Paints &amp; Color Studio
            </h1>
            <span className="font-urdu text-brand-800 text-base">
              ہیپی لیک پینٹس، ویدر شیلڈ اور ایملشن
            </span>
          </div>
          <p className="text-sm text-ink-muted">
            Authorized Happilac Paints stock: exterior weather shield drums, silk emulsions, gloss enamels, wall putty, rollers &amp; shade calculator.
          </p>
        </div>
        <button
          type="button"
          onClick={onAddPaint}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-brand-800 hover:bg-brand-900 text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Paint Item
        </button>
      </div>

      {/* Hero Paint Banner + Shade Preview Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 relative rounded-2xl overflow-hidden border border-line min-h-[300px] lg:min-h-[340px] bg-slate-900">
          <img
            src={PRODUCT_IMAGES.paints}
            alt="Happilac weather shield drums, interior emulsions, gloss enamels, and paint swatches"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-6 pt-16 text-white">
            <p className="text-xs text-white/80 font-medium">Authorized Dealer · Sangla Hill</p>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight mt-0.5">
              Complete Interior &amp; Exterior Paint Range
            </h2>
            <p className="text-xs text-white/80 mt-2 tabular-nums">
              {metrics.skuCount} paint products · {metrics.totalUnits} drums/gallons/sets in stock · Retail value {formatPKR(metrics.totalValue)}
            </p>
          </div>
        </div>

        {/* Interactive Wall Shade Studio */}
        <div className="lg:col-span-5 rounded-2xl border border-line bg-surface p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div>
              <h2 className="text-base font-semibold text-ink">Color Shade Preview</h2>
              <p className="text-xs text-ink-muted">
                Click any popular Happilac wall shade to preview tone &amp; recommended finish.
              </p>
            </div>

            {/* Live Room Wall Preview Box */}
            <div
              className="rounded-xl border border-black/10 h-28 p-4 flex flex-col justify-end transition-colors duration-200 relative overflow-hidden"
              style={{ backgroundColor: selectedShade.hex }}
            >
              <div
                className={`text-xs font-medium ${
                  selectedShade.code === 'HP-329' || selectedShade.code === 'HP-231' || selectedShade.code === 'HP-314'
                    ? 'text-white'
                    : 'text-slate-900'
                }`}
              >
                <p className="font-mono text-[11px] opacity-80">{selectedShade.code}</p>
                <p className="font-display text-base font-semibold leading-tight">
                  {selectedShade.name}
                </p>
                <p className="text-[11px] opacity-80 mt-0.5">{selectedShade.recommendedLine}</p>
              </div>
            </div>

            {/* Swatches Grid */}
            <div className="grid grid-cols-4 gap-2">
              {PAINT_SHADES.map((shade) => {
                const isSelected = shade.code === selectedShade.code;
                return (
                  <button
                    key={shade.code}
                    type="button"
                    onClick={() => setSelectedShade(shade)}
                    className={`group rounded-lg p-1 border transition-all text-left ${
                      isSelected ? 'border-brand-800 ring-1 ring-brand-800' : 'border-line hover:border-slate-400'
                    }`}
                  >
                    <span
                      className="block w-full h-8 rounded-md border border-black/10"
                      style={{ backgroundColor: shade.hex }}
                    />
                    <span className="block text-[10px] font-medium text-ink truncate mt-1 px-0.5">
                      {shade.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Paint Coverage & Estimate Calculator */}
      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-line-subtle">
          <div>
            <h2 className="text-base font-semibold text-ink">Room Paint Coverage Calculator</h2>
            <p className="text-xs text-ink-muted">
              Estimate drums or gallons required before preparing a customer paint quote.
            </p>
          </div>
          <div className="flex items-center gap-1 bg-canvas p-1 rounded-lg self-start">
            <button
              type="button"
              onClick={() => setPaintType('emulsion')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                paintType === 'emulsion' ? 'bg-white text-brand-900 shadow-xs' : 'text-ink-secondary'
              }`}
            >
              Interior Emulsion
            </button>
            <button
              type="button"
              onClick={() => setPaintType('weather')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                paintType === 'weather' ? 'bg-white text-brand-900 shadow-xs' : 'text-ink-secondary'
              }`}
            >
              Exterior Weather Shield
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-4 items-center">
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-ink-secondary">Length (ft)</label>
              <input
                type="number"
                min="4"
                value={roomLength}
                onChange={(e) => setRoomLength(e.target.value)}
                className="w-full rounded-lg border border-line px-3 py-2 text-sm font-mono tabular-nums focus:outline-none focus:border-brand-800"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-ink-secondary">Width (ft)</label>
              <input
                type="number"
                min="4"
                value={roomWidth}
                onChange={(e) => setRoomWidth(e.target.value)}
                className="w-full rounded-lg border border-line px-3 py-2 text-sm font-mono tabular-nums focus:outline-none focus:border-brand-800"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-ink-secondary">Height (ft)</label>
              <input
                type="number"
                min="6"
                value={wallHeight}
                onChange={(e) => setWallHeight(e.target.value)}
                className="w-full rounded-lg border border-line px-3 py-2 text-sm font-mono tabular-nums focus:outline-none focus:border-brand-800"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-ink-secondary">Coats</label>
              <select
                value={coats}
                onChange={(e) => setCoats(e.target.value)}
                className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm font-mono tabular-nums focus:outline-none focus:border-brand-800"
              >
                <option value="1">1 Coat</option>
                <option value="2">2 Coats</option>
                <option value="3">3 Coats</option>
              </select>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-xl bg-brand-950 text-white p-4 grid grid-cols-3 gap-3 tabular-nums">
            <div>
              <p className="text-[11px] text-white/70">Wall Area</p>
              <p className="text-base font-mono font-semibold mt-0.5">{coverage.wallArea} sq.ft</p>
            </div>
            <div>
              <p className="text-[11px] text-white/70">Recommended</p>
              <p className="text-sm font-semibold mt-0.5 leading-tight">{coverage.packLabel}</p>
            </div>
            <div>
              <p className="text-[11px] text-white/70">Est. Bill</p>
              <p className="text-base font-mono font-semibold mt-0.5">{formatPKR(coverage.estimatedCost)}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {subCategories.map((sub) => (
          <button
            key={sub}
            type="button"
            onClick={() => setSubFilter(sub)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              subFilter === sub
                ? 'bg-brand-800 text-white'
                : 'bg-surface border border-line text-ink-secondary hover:bg-canvas'
            }`}
          >
            {sub}
          </button>
        ))}
      </div>

      {/* Paint Product Photo Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {visibleItems.map((item) => {
          const media = getProductImageMeta(item);
          const state = getStockState(item);
          return (
            <article
              key={item.id}
              className="rounded-xl border border-line bg-surface overflow-hidden flex flex-col justify-between group hover:border-brand-700 transition-colors"
            >
              <div className="relative h-48 overflow-hidden bg-slate-100">
                <img
                  src={media.src}
                  alt={media.alt}
                  referrerPolicy="no-referrer"
                  style={{ objectPosition: media.objectPosition }}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent p-3 pt-8 flex items-end justify-between text-white">
                  <span className="font-mono text-[11px] opacity-90">{item.sku}</span>
                  <span className="text-[11px] font-medium">{getStockLabel(state)}</span>
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-[11px] text-ink-muted">{item.subCategory} · {item.brand}</p>
                  <h3 className="text-sm font-semibold text-ink leading-snug">{item.name}</h3>
                  {item.urduHint && (
                    <p className="font-urdu text-xs text-brand-800 leading-none py-0.5">{item.urduHint}</p>
                  )}
                  <p className="text-xs text-ink-secondary pt-0.5">
                    {item.finish}{item.spec ? ` · ${item.spec}` : ''}
                  </p>
                </div>

                <div className="pt-3 border-t border-line-subtle flex items-center justify-between gap-2">
                  <div className="tabular-nums">
                    <p className="text-base font-mono font-semibold text-ink">{formatPKR(item.salePrice)}</p>
                    <p className="text-[11px] text-ink-muted">per {item.unit}</p>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onAdjustStock(item.id, -1)}
                      disabled={item.stock <= 0}
                      className="w-7 h-7 rounded-md border border-line hover:bg-canvas disabled:opacity-35 flex items-center justify-center"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-8 text-center font-mono text-xs font-semibold tabular-nums">
                      {item.stock}
                    </span>
                    <button
                      type="button"
                      onClick={() => onAdjustStock(item.id, 1)}
                      className="w-7 h-7 rounded-md border border-line hover:bg-canvas flex items-center justify-center"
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
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-brand-800 hover:bg-brand-900 disabled:bg-line text-white text-xs font-medium transition-colors"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    Sell Now
                  </button>
                  <button
                    type="button"
                    onClick={() => onEditItem(item)}
                    className="px-3 py-2 rounded-lg border border-line hover:bg-canvas text-ink-secondary"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
