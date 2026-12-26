import { useEffect, useMemo, useState } from 'react';
import { Minus, Plus, Search, Trash2 } from 'lucide-react';
import { CategoryId, InventoryItem, PaymentMethod, SaleLineItem, SaleRecord } from '../types/store';
import { CATEGORIES } from '../data/seedData';
import { getProductImageMeta } from '../data/productMedia';
import { formatPKR } from '../utils/format';

interface PosViewProps {
  inventory: InventoryItem[];
  preselectedItem: InventoryItem | null;
  onClearPreselected: () => void;
  onCompleteSale: (payload: {
    customerName: string;
    customerPhone: string;
    items: SaleLineItem[];
    discount: number;
    paymentMethod: PaymentMethod;
    notes?: string;
  }) => SaleRecord;
  onOpenReceipt: (sale: SaleRecord) => void;
}

const PAYMENT_METHODS: PaymentMethod[] = [
  'Cash',
  'Easypaisa',
  'JazzCash',
  'Bank Transfer',
  'Credit (Udhar)',
];

export function PosView({
  inventory,
  preselectedItem,
  onClearPreselected,
  onCompleteSale,
  onOpenReceipt,
}: PosViewProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryId | 'all'>('all');
  const [cart, setCart] = useState<SaleLineItem[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [discount, setDiscount] = useState('0');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash');
  const [notes, setNotes] = useState('');

  const addItemToCart = (item: InventoryItem) => {
    if (item.stock <= 0) return;
    setCart((prev) => {
      const existing = prev.find((l) => l.itemId === item.id);
      if (existing) {
        const nextQty = Math.min(item.stock, existing.qty + 1);
        return prev.map((l) =>
          l.itemId === item.id ? { ...l, qty: nextQty, total: nextQty * l.unitPrice } : l
        );
      }
      return [
        ...prev,
        {
          itemId: item.id,
          sku: item.sku,
          name: item.name,
          unit: item.unit,
          qty: 1,
          unitPrice: item.salePrice,
          total: item.salePrice,
        },
      ];
    });
  };

  useEffect(() => {
    if (preselectedItem) {
      addItemToCart(preselectedItem);
      onClearPreselected();
    }
  }, [preselectedItem, onClearPreselected]);

  const updateCartQty = (itemId: string, delta: number) => {
    const stockItem = inventory.find((i) => i.id === itemId);
    const maxQty = stockItem?.stock ?? 999;
    setCart((prev) =>
      prev
        .map((line) => {
          if (line.itemId !== itemId) return line;
          const nextQty = Math.min(maxQty, line.qty + delta);
          if (nextQty <= 0) return null;
          return { ...line, qty: nextQty, total: nextQty * line.unitPrice };
        })
        .filter(Boolean) as SaleLineItem[]
    );
  };

  const removeFromCart = (itemId: string) => {
    setCart((prev) => prev.filter((l) => l.itemId !== itemId));
  };

  const catalogItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return inventory.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        item.brand.toLowerCase().includes(q) ||
        (item.urduHint?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [inventory, categoryFilter, search]);

  const totals = useMemo(() => {
    const subtotal = cart.reduce((sum, l) => sum + l.total, 0);
    const safeDiscount = Math.max(0, Math.min(subtotal, Number(discount) || 0));
    return { subtotal, discount: safeDiscount, total: subtotal - safeDiscount };
  }, [cart, discount]);

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    const sale = onCompleteSale({
      customerName,
      customerPhone,
      items: cart,
      discount: totals.discount,
      paymentMethod,
      notes: notes.trim() || undefined,
    });
    setCart([]);
    setCustomerName('');
    setCustomerPhone('');
    setDiscount('0');
    setNotes('');
    setPaymentMethod('Cash');
    onOpenReceipt(sale);
  };

  return (
    <div className="space-y-5">
      <div className="border-b border-line pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-ink">Point of Sale (Billing)</h1>
        <p className="text-sm text-ink-muted mt-0.5">
          Select hardware, sanitary, paint, or fridge jali items to generate an invoice and auto-update stock.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left: Item Selector */}
        <div className="xl:col-span-7 space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Quick find item by name, SKU, brand..."
              className="w-full rounded-lg border border-line bg-surface pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:border-brand-800"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                categoryFilter === 'all'
                  ? 'bg-brand-800 text-white'
                  : 'bg-surface border border-line text-ink-secondary hover:bg-canvas'
              }`}
            >
              All
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  categoryFilter === cat.id
                    ? 'bg-brand-800 text-white'
                    : 'bg-surface border border-line text-ink-secondary hover:bg-canvas'
                }`}
              >
                {cat.shortLabel}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[620px] overflow-y-auto pr-1">
            {catalogItems.map((item) => {
              const inCartQty = cart.find((l) => l.itemId === item.id)?.qty ?? 0;
              const outOfStock = item.stock <= 0;
              const media = getProductImageMeta(item);
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={outOfStock}
                  onClick={() => addItemToCart(item)}
                  className={`text-left rounded-xl border p-3 transition-colors flex flex-col justify-between gap-2.5 ${
                    outOfStock
                      ? 'border-line bg-canvas opacity-55 cursor-not-allowed'
                      : inCartQty > 0
                      ? 'border-brand-800 bg-brand-50/40 hover:bg-brand-50'
                      : 'border-line bg-surface hover:border-brand-700'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={media.src}
                      alt={media.alt}
                      referrerPolicy="no-referrer"
                      style={{ objectPosition: media.objectPosition }}
                      className="w-14 h-14 rounded-lg object-cover border border-line shrink-0 bg-slate-100"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between text-[11px] text-ink-muted">
                        <span className="font-mono">{item.sku}</span>
                        <span className="tabular-nums">
                          {outOfStock ? 'Out of stock' : `${item.stock} left`}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-ink mt-0.5 leading-snug line-clamp-2">{item.name}</p>
                      <p className="text-xs text-ink-muted mt-0.5 truncate">
                        {item.brand}{item.finish ? ` · ${item.finish}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-line-subtle">
                    <span className="font-mono text-sm font-semibold text-ink tabular-nums">
                      {formatPKR(item.salePrice)}
                      <span className="text-[11px] font-sans font-normal text-ink-muted">
                        {' '}/ {item.unit}
                      </span>
                    </span>
                    <span className="text-xs font-medium text-brand-800 tabular-nums">
                      {inCartQty > 0 ? `Added (${inCartQty})` : '+ Add'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Active Bill / Invoice Builder */}
        <form
          onSubmit={handleCheckout}
          className="xl:col-span-5 rounded-xl border border-line bg-surface p-5 space-y-4 sticky top-20"
        >
          <div className="flex items-center justify-between border-b border-line pb-3">
            <h2 className="text-base font-semibold text-ink">Current Bill</h2>
            {cart.length > 0 && (
              <button
                type="button"
                onClick={() => setCart([])}
                className="text-xs font-medium text-red-700 hover:underline"
              >
                Clear bill
              </button>
            )}
          </div>

          {cart.length === 0 ? (
            <div className="py-10 text-center text-sm text-ink-muted">
              Click any item on the left to add it to this customer bill.
            </div>
          ) : (
            <div className="divide-y divide-line-subtle max-h-[260px] overflow-y-auto pr-1">
              {cart.map((line) => (
                <div key={line.itemId} className="py-2.5 flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-ink leading-snug">{line.name}</p>
                    <p className="text-xs text-ink-muted font-mono tabular-nums">
                      {formatPKR(line.unitPrice)} × {line.qty}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateCartQty(line.itemId, -1)}
                      className="w-6 h-6 rounded border border-line hover:bg-canvas flex items-center justify-center"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-6 text-center font-mono text-xs font-semibold tabular-nums">
                      {line.qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateCartQty(line.itemId, 1)}
                      className="w-6 h-6 rounded border border-line hover:bg-canvas flex items-center justify-center"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromCart(line.itemId)}
                      className="ml-1 p-1 text-ink-muted hover:text-red-700"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <span className="font-mono text-xs font-semibold text-ink w-20 text-right tabular-nums shrink-0 pt-0.5">
                    {formatPKR(line.total)}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-line">
            <div className="space-y-1">
              <label className="text-xs font-medium text-ink-secondary">Customer Name</label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Walk-in Customer"
                className="w-full rounded-lg border border-line px-3 py-2 text-sm focus:outline-none focus:border-brand-800"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-ink-secondary">Phone (optional)</label>
              <input
                type="text"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="0300-XXXXXXX"
                className="w-full rounded-lg border border-line px-3 py-2 text-sm font-mono focus:outline-none focus:border-brand-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-ink-secondary">Payment Method</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm focus:outline-none focus:border-brand-800"
              >
                {PAYMENT_METHODS.map((pm) => (
                  <option key={pm} value={pm}>
                    {pm}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-ink-secondary">Discount (PKR)</label>
              <input
                type="number"
                min="0"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                className="w-full rounded-lg border border-line px-3 py-2 text-sm font-mono tabular-nums focus:outline-none focus:border-brand-800"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-ink-secondary">Bill Note (optional)</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Warranty or site delivery details..."
              className="w-full rounded-lg border border-line px-3 py-2 text-sm focus:outline-none focus:border-brand-800"
            />
          </div>

          <div className="rounded-lg bg-canvas p-4 space-y-1.5 text-xs tabular-nums">
            <div className="flex justify-between text-ink-secondary">
              <span>Subtotal</span>
              <span className="font-mono">{formatPKR(totals.subtotal)}</span>
            </div>
            {totals.discount > 0 && (
              <div className="flex justify-between text-ink-secondary">
                <span>Discount</span>
                <span className="font-mono">- {formatPKR(totals.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-base font-bold text-ink pt-2 border-t border-line">
              <span>Net Payable</span>
              <span className="font-mono">{formatPKR(totals.total)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={cart.length === 0}
            className="w-full py-2.5 rounded-lg bg-brand-800 hover:bg-brand-900 disabled:bg-line disabled:text-ink-muted text-white text-sm font-medium transition-colors"
          >
            Complete Sale &amp; Print Receipt
          </button>
        </form>
      </div>
    </div>
  );
}
