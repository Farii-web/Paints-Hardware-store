import { useMemo, useState } from 'react';
import {
  Download,
  LayoutGrid,
  List,
  Minus,
  Pencil,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { CategoryId, InventoryItem } from '../types/store';
import { CATEGORIES, CATEGORY_MAP } from '../data/seedData';
import { getProductImageMeta } from '../data/productMedia';
import {
  exportInventoryCSV,
  formatPKR,
  getStockLabel,
  getStockState,
} from '../utils/format';

interface InventoryViewProps {
  inventory: InventoryItem[];
  initialFilter: CategoryId | 'all' | 'low';
  onFilterChange: (filter: CategoryId | 'all' | 'low') => void;
  onAddItem: () => void;
  onEditItem: (item: InventoryItem) => void;
  onDeleteItem: (id: string) => void;
  onAdjustStock: (id: string, delta: number) => void;
  onQuickSell: (item: InventoryItem) => void;
}

export function InventoryView({
  inventory,
  initialFilter,
  onFilterChange,
  onAddItem,
  onEditItem,
  onDeleteItem,
  onAdjustStock,
  onQuickSell,
}: InventoryViewProps) {
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'stock-asc' | 'price-desc' | 'value-desc'>('name');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return inventory
      .filter((item) => {
        if (initialFilter === 'low') {
          if (item.stock > item.minStock) return false;
        } else if (initialFilter !== 'all') {
          if (item.category !== initialFilter) return false;
        }
        if (!q) return true;
        return (
          item.name.toLowerCase().includes(q) ||
          item.sku.toLowerCase().includes(q) ||
          item.brand.toLowerCase().includes(q) ||
          item.subCategory.toLowerCase().includes(q) ||
          (item.finish?.toLowerCase().includes(q) ?? false) ||
          (item.urduHint?.toLowerCase().includes(q) ?? false) ||
          (item.spec?.toLowerCase().includes(q) ?? false)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'stock-asc') return a.stock - b.stock;
        if (sortBy === 'price-desc') return b.salePrice - a.salePrice;
        if (sortBy === 'value-desc') return b.stock * b.salePrice - a.stock * a.salePrice;
        return a.name.localeCompare(b.name);
      });
  }, [inventory, initialFilter, search, sortBy]);

  const summary = useMemo(() => {
    const units = filteredItems.reduce((sum, i) => sum + i.stock, 0);
    const value = filteredItems.reduce((sum, i) => sum + i.stock * i.salePrice, 0);
    return { units, value };
  }, [filteredItems]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-line pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Inventory Stock</h1>
          <p className="text-sm text-ink-muted mt-0.5 tabular-nums">
            Showing {filteredItems.length} items · {summary.units} units · Retail value {formatPKR(summary.value)}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => exportInventoryCSV(filteredItems)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-line bg-surface hover:bg-canvas text-xs font-medium text-ink transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={onAddItem}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-brand-800 hover:bg-brand-900 text-white text-xs font-medium transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Item
          </button>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => onFilterChange('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
            initialFilter === 'all'
              ? 'bg-brand-800 text-white'
              : 'bg-surface border border-line text-ink-secondary hover:text-ink hover:bg-canvas'
          }`}
        >
          All Stock ({inventory.length})
        </button>
        <button
          type="button"
          onClick={() => onFilterChange('low')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
            initialFilter === 'low'
              ? 'bg-amber-700 text-white'
              : 'bg-surface border border-line text-amber-800 hover:bg-amber-50'
          }`}
        >
          Low Stock ({inventory.filter((i) => i.stock <= i.minStock).length})
        </button>
        {CATEGORIES.map((cat) => {
          const count = inventory.filter((i) => i.category === cat.id).length;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onFilterChange(cat.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                initialFilter === cat.id
                  ? 'bg-brand-800 text-white'
                  : 'bg-surface border border-line text-ink-secondary hover:text-ink hover:bg-canvas'
              }`}
            >
              {cat.shortLabel} ({count})
            </button>
          );
        })}
      </div>

      {/* Search, Sort & View Toggle Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search paint, motor, drum, tuti, kundi, stand, jali..."
            className="w-full rounded-lg border border-line bg-surface pl-9 pr-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-brand-800"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0 justify-between sm:justify-end">
          <div className="flex items-center gap-2">
            <label className="text-xs text-ink-muted whitespace-nowrap">Sort by</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="rounded-lg border border-line bg-surface px-3 py-2 text-xs font-medium text-ink focus:outline-none focus:border-brand-800"
            >
              <option value="name">Name (A–Z)</option>
              <option value="stock-asc">Lowest Stock First</option>
              <option value="price-desc">Highest Price</option>
              <option value="value-desc">Highest Stock Value</option>
            </select>
          </div>

          <div className="flex items-center bg-surface border border-line rounded-lg p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              aria-label="Table view"
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === 'table' ? 'bg-brand-800 text-white' : 'text-ink-muted hover:text-ink'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Photo grid view"
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === 'grid' ? 'bg-brand-800 text-white' : 'text-ink-muted hover:text-ink'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {filteredItems.length === 0 ? (
        <div className="rounded-xl border border-line bg-surface py-12 px-4 text-center">
          <p className="text-sm font-medium text-ink">No matching items found</p>
          <p className="text-xs text-ink-muted mt-1">
            Try clearing your search or add a new item to this category.
          </p>
          <button
            type="button"
            onClick={onAddItem}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-800 text-white text-xs font-medium hover:bg-brand-900"
          >
            <Plus className="w-3.5 h-3.5" />
            Add New Item
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        /* Photo Grid View */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredItems.map((item) => {
            const media = getProductImageMeta(item);
            const state = getStockState(item);
            const cat = CATEGORY_MAP[item.category];
            return (
              <article
                key={item.id}
                className="rounded-2xl border border-line bg-surface overflow-hidden flex flex-col justify-between group hover:border-brand-700 transition-colors"
              >
                <div className="relative h-40 bg-slate-100 overflow-hidden">
                  <img
                    src={media.src}
                    alt={media.alt}
                    referrerPolicy="no-referrer"
                    style={{ objectPosition: media.objectPosition }}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent p-2.5 pt-8 flex items-end justify-between text-white text-[11px]">
                    <span className="font-mono opacity-90">{item.sku}</span>
                    <span
                      className={`font-semibold ${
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

                <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <p className="text-[11px] text-ink-muted">{cat.shortLabel} · {item.brand}</p>
                    <h3 className="text-sm font-semibold text-ink leading-snug mt-0.5 line-clamp-2">
                      {item.name}
                    </h3>
                  </div>

                  <div className="flex items-center justify-between pt-2.5 border-t border-line-subtle tabular-nums">
                    <span className="font-mono text-sm font-semibold text-ink">
                      {formatPKR(item.salePrice)}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onAdjustStock(item.id, -1)}
                        disabled={item.stock <= 0}
                        className="w-6 h-6 rounded border border-line hover:bg-canvas disabled:opacity-35 flex items-center justify-center"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-7 text-center font-mono text-xs font-semibold">
                        {item.stock}
                      </span>
                      <button
                        type="button"
                        onClick={() => onAdjustStock(item.id, 1)}
                        className="w-6 h-6 rounded border border-line hover:bg-canvas flex items-center justify-center"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onQuickSell(item)}
                      disabled={item.stock <= 0}
                      className="flex-1 py-1.5 rounded-lg bg-brand-800 hover:bg-brand-900 disabled:bg-line text-white text-xs font-medium"
                    >
                      Sell
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditItem(item)}
                      className="p-1.5 rounded-lg border border-line hover:bg-canvas text-ink-secondary"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        /* Data Table View with Real Product Thumbnails */
        <div className="rounded-xl border border-line bg-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[840px]">
              <thead>
                <tr className="border-b border-line bg-canvas/70 text-[11px] font-semibold text-ink-secondary">
                  <th className="py-3 px-4">Product &amp; Specification</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4 text-right">Cost</th>
                  <th className="py-3 px-4 text-right">Sale Price</th>
                  <th className="py-3 px-4 text-center">Stock Level</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-subtle text-sm">
                {filteredItems.map((item) => {
                  const state = getStockState(item);
                  const cat = CATEGORY_MAP[item.category];
                  const media = getProductImageMeta(item);
                  return (
                    <tr key={item.id} className="hover:bg-canvas/50 transition-colors">
                      <td className="py-2.5 px-4 max-w-[330px]">
                        <div className="flex items-center gap-3">
                          <img
                            src={media.src}
                            alt={media.alt}
                            referrerPolicy="no-referrer"
                            style={{ objectPosition: media.objectPosition }}
                            className="w-11 h-11 rounded-lg object-cover border border-line shrink-0 bg-slate-100"
                          />
                          <div className="min-w-0">
                            <p className="font-medium text-ink leading-snug truncate">{item.name}</p>
                            <p className="text-xs text-ink-muted mt-0.5 truncate">
                              <span className="font-mono">{item.sku}</span>
                              {' · '}
                              {item.brand}
                              {item.finish ? ` · ${item.finish}` : ''}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <p className="text-xs font-medium text-ink">{cat.shortLabel}</p>
                        <p className="text-xs text-ink-muted">{item.subCategory}</p>
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs text-ink-muted tabular-nums">
                        {formatPKR(item.costPrice)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs font-semibold text-ink tabular-nums">
                        {formatPKR(item.salePrice)}
                        <span className="block text-[11px] font-sans font-normal text-ink-muted">
                          per {item.unit}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onAdjustStock(item.id, -1)}
                            disabled={item.stock <= 0}
                            aria-label={`Decrease stock for ${item.name}`}
                            className="w-7 h-7 rounded-md border border-line bg-surface hover:bg-canvas disabled:opacity-40 flex items-center justify-center text-ink-secondary transition-colors"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-10 text-center font-mono text-sm font-semibold text-ink tabular-nums">
                            {item.stock}
                          </span>
                          <button
                            type="button"
                            onClick={() => onAdjustStock(item.id, 1)}
                            aria-label={`Increase stock for ${item.name}`}
                            className="w-7 h-7 rounded-md border border-line bg-surface hover:bg-canvas flex items-center justify-center text-ink-secondary transition-colors"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-[11px] text-center text-ink-muted mt-0.5 tabular-nums">
                          min {item.minStock}
                        </p>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`text-xs font-medium whitespace-nowrap ${
                            state === 'out'
                              ? 'text-red-700'
                              : state === 'low'
                              ? 'text-amber-700'
                              : 'text-emerald-700'
                          }`}
                        >
                          {getStockLabel(state)}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        {confirmDeleteId === item.id ? (
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteItem(item.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2.5 py-1 rounded-md bg-red-700 hover:bg-red-800 text-white text-xs font-medium"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1 rounded-md border border-line text-xs text-ink-secondary hover:bg-canvas"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => onQuickSell(item)}
                              disabled={item.stock <= 0}
                              title="Add to POS sale"
                              className="p-1.5 rounded-lg text-brand-800 hover:bg-brand-50 disabled:opacity-35 transition-colors"
                            >
                              <ShoppingBag className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onEditItem(item)}
                              title="Edit item"
                              className="p-1.5 rounded-lg text-ink-secondary hover:bg-canvas transition-colors"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(item.id)}
                              title="Delete item"
                              className="p-1.5 rounded-lg text-ink-muted hover:text-red-700 hover:bg-red-50 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
