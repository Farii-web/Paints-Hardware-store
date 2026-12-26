import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { CategoryId, InventoryItem } from '../types/store';
import { CATEGORIES } from '../data/seedData';

interface ItemFormModalProps {
  open: boolean;
  editingItem: InventoryItem | null;
  defaultCategory?: CategoryId;
  onClose: () => void;
  onSave: (data: Omit<InventoryItem, 'id' | 'updatedAt'>, editingId?: string) => void;
}

const SUB_CATEGORY_SUGGESTIONS: Record<CategoryId, string[]> = {
  paints: ['Exterior Paint', 'Interior Paint', 'Enamel Paint', 'Prep & Primers', 'Brushes & Rollers'],
  'motors-drums': ['Water Motors', 'Submersible Pumps', 'Water Drums & Tanks', 'Motor Controls'],
  'doors-locks': ['Kundiya & Latches', 'Door Stands & Stoppers', 'Handles & Pulls', 'Locks & Security'],
  'taps-showers': ['Bib Cocks', 'Basin Mixers', 'Sink Mixers', 'Fancy Showers', 'Muslim Showers', 'Valves & Drains'],
  'fridge-jali': ['Ready Fridge Jali', 'Freezer Racks', 'Raw Material'],
  'pipes-tools': ['PPRC Pipes', 'UPVC Pipes', 'Power Tools', 'Hand Tools', 'Fasteners'],
};

export function ItemFormModal({
  open,
  editingItem,
  defaultCategory = 'taps-showers',
  onClose,
  onSave,
}: ItemFormModalProps) {
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [urduHint, setUrduHint] = useState('');
  const [category, setCategory] = useState<CategoryId>(defaultCategory);
  const [subCategory, setSubCategory] = useState('');
  const [brand, setBrand] = useState('');
  const [finish, setFinish] = useState('');
  const [spec, setSpec] = useState('');
  const [unit, setUnit] = useState('Piece');
  const [costPrice, setCostPrice] = useState('');
  const [salePrice, setSalePrice] = useState('');
  const [stock, setStock] = useState('');
  const [minStock, setMinStock] = useState('5');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingItem) {
      setName(editingItem.name);
      setSku(editingItem.sku);
      setUrduHint(editingItem.urduHint ?? '');
      setCategory(editingItem.category);
      setSubCategory(editingItem.subCategory);
      setBrand(editingItem.brand);
      setFinish(editingItem.finish ?? '');
      setSpec(editingItem.spec ?? '');
      setUnit(editingItem.unit);
      setCostPrice(String(editingItem.costPrice));
      setSalePrice(String(editingItem.salePrice));
      setStock(String(editingItem.stock));
      setMinStock(String(editingItem.minStock));
    } else {
      setName('');
      setSku('');
      setUrduHint('');
      setCategory(defaultCategory);
      setSubCategory(SUB_CATEGORY_SUGGESTIONS[defaultCategory][0]);
      setBrand('');
      setFinish('');
      setSpec('');
      setUnit('Piece');
      setCostPrice('');
      setSalePrice('');
      setStock('10');
      setMinStock('5');
    }
    setError('');
  }, [open, editingItem, defaultCategory]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter the item name.');
      return;
    }
    const parsedSale = Number(salePrice);
    const parsedCost = Number(costPrice || 0);
    const parsedStock = Math.max(0, Math.floor(Number(stock || 0)));
    const parsedMin = Math.max(0, Math.floor(Number(minStock || 0)));

    if (!Number.isFinite(parsedSale) || parsedSale <= 0) {
      setError('Please enter a valid sale price in PKR.');
      return;
    }

    onSave(
      {
        sku: sku.trim().toUpperCase() || `SP-${Date.now().toString().slice(-4)}`,
        name: name.trim(),
        urduHint: urduHint.trim() || undefined,
        category,
        subCategory: subCategory.trim() || SUB_CATEGORY_SUGGESTIONS[category][0],
        brand: brand.trim() || 'Sangla Local',
        finish: finish.trim() || undefined,
        spec: spec.trim() || undefined,
        unit: unit.trim() || 'Piece',
        costPrice: Number.isFinite(parsedCost) && parsedCost >= 0 ? parsedCost : 0,
        salePrice: parsedSale,
        stock: parsedStock,
        minStock: parsedMin,
      },
      editingItem?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-surface rounded-xl border border-line w-full max-w-xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-line sticky top-0 bg-surface z-10">
          <div>
            <h2 className="text-base font-semibold text-ink">
              {editingItem ? 'Edit Inventory Item' : 'Add New Inventory Item'}
            </h2>
            <p className="text-xs text-ink-muted">
              Keep stock levels, finish details, and PKR prices up to date
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-lg hover:bg-canvas text-ink-secondary"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-xs font-medium text-ink-secondary">Item Name *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Fancy Rain Shower Set"
                className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink focus:outline-none focus:border-brand-800"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-ink-secondary">SKU Code</label>
              <input
                type="text"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="TAP-01"
                className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm font-mono text-ink focus:outline-none focus:border-brand-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-ink-secondary">Category *</label>
              <select
                value={category}
                onChange={(e) => {
                  const next = e.target.value as CategoryId;
                  setCategory(next);
                  setSubCategory(SUB_CATEGORY_SUGGESTIONS[next][0]);
                }}
                className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink focus:outline-none focus:border-brand-800"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-ink-secondary">Sub-Category</label>
              <input
                list="subcategory-options"
                type="text"
                value={subCategory}
                onChange={(e) => setSubCategory(e.target.value)}
                className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink focus:outline-none focus:border-brand-800"
              />
              <datalist id="subcategory-options">
                {SUB_CATEGORY_SUGGESTIONS[category].map((opt) => (
                  <option key={opt} value={opt} />
                ))}
              </datalist>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-ink-secondary">Brand</label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="Happilac, Porta..."
                className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink focus:outline-none focus:border-brand-800"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-ink-secondary">Finish / Material</label>
              <input
                type="text"
                value={finish}
                onChange={(e) => setFinish(e.target.value)}
                placeholder="Matte Black, SS 304..."
                className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink focus:outline-none focus:border-brand-800"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-ink-secondary">Urdu Name (optional)</label>
              <input
                type="text"
                value={urduHint}
                onChange={(e) => setUrduHint(e.target.value)}
                placeholder="دروازے کی کنڈی"
                className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink focus:outline-none focus:border-brand-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-ink-secondary">Size / Specification</label>
              <input
                type="text"
                value={spec}
                onChange={(e) => setSpec(e.target.value)}
                placeholder='e.g., 12 inch · 20" × 14.5"'
                className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink focus:outline-none focus:border-brand-800"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-ink-secondary">Unit</label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink focus:outline-none focus:border-brand-800"
              >
                <option value="Piece">Piece</option>
                <option value="Set">Set</option>
                <option value="Pair">Pair</option>
                <option value="Unit">Unit</option>
                <option value="Drum">Drum</option>
                <option value="Gallon">Gallon</option>
                <option value="Quarter">Quarter</option>
                <option value="Bag">Bag</option>
                <option value="Length">Length</option>
                <option value="Roll">Roll</option>
                <option value="Box">Box</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-ink-secondary">Cost (PKR)</label>
              <input
                type="number"
                min="0"
                value={costPrice}
                onChange={(e) => setCostPrice(e.target.value)}
                placeholder="0"
                className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm font-mono tabular-nums text-ink focus:outline-none focus:border-brand-800"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-ink-secondary">Sale (PKR) *</label>
              <input
                type="number"
                min="0"
                value={salePrice}
                onChange={(e) => setSalePrice(e.target.value)}
                placeholder="0"
                className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm font-mono tabular-nums text-ink focus:outline-none focus:border-brand-800"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-ink-secondary">Stock Qty</label>
              <input
                type="number"
                min="0"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm font-mono tabular-nums text-ink focus:outline-none focus:border-brand-800"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-ink-secondary">Min Alert</label>
              <input
                type="number"
                min="0"
                value={minStock}
                onChange={(e) => setMinStock(e.target.value)}
                className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm font-mono tabular-nums text-ink focus:outline-none focus:border-brand-800"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-line">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-line text-sm font-medium text-ink-secondary hover:bg-canvas transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-brand-800 hover:bg-brand-900 text-white text-sm font-medium transition-colors"
            >
              {editingItem ? 'Save Changes' : 'Add Item'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
