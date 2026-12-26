import { useMemo, useState } from 'react';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { FridgeJaliOrder, InventoryItem, JaliOrderStatus } from '../types/store';
import { getProductImageMeta, PRODUCT_IMAGES } from '../data/productMedia';
import { formatDate, formatPKR, getStockLabel, getStockState } from '../utils/format';

interface FridgeJaliViewProps {
  inventory: InventoryItem[];
  orders: FridgeJaliOrder[];
  onAddOrder: (order: Omit<FridgeJaliOrder, 'id' | 'orderNo' | 'createdAt'>) => FridgeJaliOrder;
  onUpdateOrderStatus: (id: string, status: JaliOrderStatus) => void;
  onDeleteOrder: (id: string) => void;
  onAddStockItem: () => void;
  onAdjustStock: (id: string, delta: number) => void;
  onQuickSell: (item: InventoryItem) => void;
}

const MATERIAL_RATES_PER_SQFT: Record<FridgeJaliOrder['material'], number> = {
  'PVC Coated Steel': 580,
  'Powder Coated White': 540,
  'Heavy Gauge Galvanized': 620,
  'Stainless Steel 304': 880,
};

const NEXT_STATUS: Record<JaliOrderStatus, JaliOrderStatus | null> = {
  Pending: 'In Making',
  'In Making': 'Ready',
  Ready: 'Delivered',
  Delivered: null,
};

const STATUS_STYLE: Record<JaliOrderStatus, string> = {
  Pending: 'text-ink-secondary',
  'In Making': 'text-amber-700',
  Ready: 'text-brand-800',
  Delivered: 'text-emerald-700',
};

export function FridgeJaliView({
  inventory,
  orders,
  onAddOrder,
  onUpdateOrderStatus,
  onDeleteOrder,
  onAddStockItem,
  onAdjustStock,
  onQuickSell,
}: FridgeJaliViewProps) {
  const readyJaliStock = useMemo(
    () => inventory.filter((i) => i.category === 'fridge-jali'),
    [inventory]
  );

  // Custom Order Form state
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [fridgeBrand, setFridgeBrand] = useState('Dawlance');
  const [widthInches, setWidthInches] = useState('21');
  const [depthInches, setDepthInches] = useState('15.5');
  const [material, setMaterial] = useState<FridgeJaliOrder['material']>('PVC Coated Steel');
  const [qty, setQty] = useState('2');
  const [advancePaid, setAdvancePaid] = useState('1000');
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return d.toISOString().slice(0, 10);
  });
  const [notes, setNotes] = useState('');
  const [statusFilter, setStatusFilter] = useState<JaliOrderStatus | 'All'>('All');
  const [formError, setFormError] = useState('');
  const [orderSuccess, setOrderSuccess] = useState('');

  const estimate = useMemo(() => {
    const w = Math.max(1, Number(widthInches) || 0);
    const d = Math.max(1, Number(depthInches) || 0);
    const q = Math.max(1, Math.floor(Number(qty) || 1));
    const areaSqFt = (w * d) / 144;
    const rate = MATERIAL_RATES_PER_SQFT[material];
    const unitPrice = Math.max(950, Math.round((areaSqFt * rate) / 50) * 50);
    const totalPrice = unitPrice * q;
    const adv = Math.max(0, Math.min(totalPrice, Number(advancePaid) || 0));
    return { areaSqFt, rate, unitPrice, totalPrice, balance: totalPrice - adv, qty: q, adv };
  }, [widthInches, depthInches, material, qty, advancePaid]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => statusFilter === 'All' || o.status === statusFilter);
  }, [orders, statusFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setFormError('Please enter customer name.');
      return;
    }
    const w = Number(widthInches);
    const d = Number(depthInches);
    if (!w || !d || w <= 0 || d <= 0) {
      setFormError('Please enter valid width and depth in inches.');
      return;
    }
    const created = onAddOrder({
      customerName: customerName.trim(),
      phone: phone.trim(),
      fridgeBrand: fridgeBrand.trim() || 'Standard Fridge',
      widthInches: w,
      depthInches: d,
      material,
      qty: estimate.qty,
      unitPrice: estimate.unitPrice,
      totalPrice: estimate.totalPrice,
      advancePaid: estimate.adv,
      dueDate,
      status: 'Pending',
      notes: notes.trim() || undefined,
    });
    setFormError('');
    setOrderSuccess(`Order ${created.orderNo} saved for ${created.customerName}.`);
    setCustomerName('');
    setPhone('');
    setNotes('');
    window.setTimeout(() => setOrderSuccess(''), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between border-b border-line pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-baseline gap-x-3">
            <h1 className="text-2xl font-bold tracking-tight text-ink">
              Fridge Jali Workshop &amp; Stock
            </h1>
            <span className="font-urdu text-brand-800 text-base">
              فریج کی جالی تیار آرڈر اور اسٹاک
            </span>
          </div>
          <p className="text-sm text-ink-muted">
            In-house custom-made refrigerator wire shelves, freezer racks, deep freezer baskets, and ready-made sizes.
          </p>
        </div>
        <button
          type="button"
          onClick={onAddStockItem}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-line bg-surface hover:bg-canvas text-xs font-medium text-ink transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Ready Jali Stock
        </button>
      </div>

      {/* Studio Workshop Hero Banner */}
      <div className="relative h-56 sm:h-64 rounded-2xl overflow-hidden border border-line bg-slate-900">
        <img
          src={PRODUCT_IMAGES.fridgeJali}
          alt="Custom-fabricated PVC coated white fridge shelf, stainless steel freezer partition, and hanging wire basket"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-6 pt-16 text-white flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
          <div>
            <p className="text-xs text-white/80">In-House Fabrication · All Fridge Brands</p>
            <h2 className="text-lg sm:text-xl font-semibold mt-0.5">
              Dawlance · Haier · Pel · Orient · Commercial Deep Freezers
            </h2>
          </div>
          <p className="text-xs font-mono text-white/85 tabular-nums">
            {orders.filter((o) => o.status !== 'Delivered').length} active custom orders
          </p>
        </div>
      </div>

      {/* Main Split: Custom Order Calculator & Orders Queue */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Custom Jali Fabrication Form */}
        <form
          onSubmit={handleSubmit}
          className="xl:col-span-5 rounded-xl border border-line bg-surface p-5 space-y-4"
        >
          <div>
            <h2 className="text-base font-semibold text-ink">New Custom Fridge Jali Order</h2>
            <p className="text-xs text-ink-muted">
              Enter shelf dimensions in inches for an instant fabrication estimate.
            </p>
          </div>

          {formError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
              {formError}
            </div>
          )}
          {orderSuccess && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
              {orderSuccess}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-ink-secondary">Customer Name *</label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g., Aslam Khan"
                className="w-full rounded-lg border border-line px-3 py-2 text-sm focus:outline-none focus:border-brand-800"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-ink-secondary">Phone Number</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0300-XXXXXXX"
                className="w-full rounded-lg border border-line px-3 py-2 text-sm font-mono focus:outline-none focus:border-brand-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-ink-secondary">Fridge Brand / Model</label>
              <input
                type="text"
                value={fridgeBrand}
                onChange={(e) => setFridgeBrand(e.target.value)}
                placeholder="Dawlance, Haier, Pel..."
                className="w-full rounded-lg border border-line px-3 py-2 text-sm focus:outline-none focus:border-brand-800"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-ink-secondary">Wire Material</label>
              <select
                value={material}
                onChange={(e) => setMaterial(e.target.value as FridgeJaliOrder['material'])}
                className="w-full rounded-lg border border-line px-3 py-2 text-sm bg-surface focus:outline-none focus:border-brand-800"
              >
                {Object.keys(MATERIAL_RATES_PER_SQFT).map((mat) => (
                  <option key={mat} value={mat}>
                    {mat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-ink-secondary">Width (in)</label>
              <input
                type="number"
                step="0.5"
                min="4"
                value={widthInches}
                onChange={(e) => setWidthInches(e.target.value)}
                className="w-full rounded-lg border border-line px-3 py-2 text-sm font-mono tabular-nums focus:outline-none focus:border-brand-800"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-ink-secondary">Depth (in)</label>
              <input
                type="number"
                step="0.5"
                min="4"
                value={depthInches}
                onChange={(e) => setDepthInches(e.target.value)}
                className="w-full rounded-lg border border-line px-3 py-2 text-sm font-mono tabular-nums focus:outline-none focus:border-brand-800"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-ink-secondary">Quantity</label>
              <input
                type="number"
                min="1"
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                className="w-full rounded-lg border border-line px-3 py-2 text-sm font-mono tabular-nums focus:outline-none focus:border-brand-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-ink-secondary">Advance Paid (PKR)</label>
              <input
                type="number"
                min="0"
                value={advancePaid}
                onChange={(e) => setAdvancePaid(e.target.value)}
                className="w-full rounded-lg border border-line px-3 py-2 text-sm font-mono tabular-nums focus:outline-none focus:border-brand-800"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-ink-secondary">Delivery Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-lg border border-line px-3 py-2 text-sm focus:outline-none focus:border-brand-800"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-ink-secondary">Notes / Special Slot</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Extra center rod, rounded front lip"
              className="w-full rounded-lg border border-line px-3 py-2 text-sm focus:outline-none focus:border-brand-800"
            />
          </div>

          {/* Live Estimate Strip */}
          <div className="rounded-lg bg-canvas border border-line-subtle p-3.5 space-y-1.5 text-xs tabular-nums">
            <div className="flex justify-between text-ink-secondary">
              <span>Calculated Area ({estimate.areaSqFt.toFixed(2)} sq.ft × {formatPKR(estimate.rate)})</span>
              <span className="font-mono">{formatPKR(estimate.unitPrice)} / pc</span>
            </div>
            <div className="flex justify-between font-semibold text-ink text-sm pt-1 border-t border-line">
              <span>Total Order Estimate</span>
              <span className="font-mono">{formatPKR(estimate.totalPrice)}</span>
            </div>
            <div className="flex justify-between text-ink-secondary">
              <span>Balance on Pickup</span>
              <span className="font-mono font-medium text-brand-800">{formatPKR(estimate.balance)}</span>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-brand-800 hover:bg-brand-900 text-white text-sm font-medium transition-colors"
          >
            Save Custom Jali Order
          </button>
        </form>

        {/* Custom Fabrication Orders Tracker */}
        <div className="xl:col-span-7 rounded-xl border border-line bg-surface overflow-hidden">
          <div className="px-5 py-4 border-b border-line flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-ink">Workshop Order Queue</h2>
              <p className="text-xs text-ink-muted">
                Track custom-made fridge jali jobs from pending measurement to delivery
              </p>
            </div>
            <div className="flex items-center gap-1 overflow-x-auto">
              {(['All', 'Pending', 'In Making', 'Ready', 'Delivered'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                    statusFilter === status
                      ? 'bg-brand-800 text-white'
                      : 'text-ink-secondary hover:bg-canvas'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-line-subtle">
            {filteredOrders.length === 0 ? (
              <div className="p-10 text-center text-sm text-ink-muted">
                No custom fridge jali orders in this status.
              </div>
            ) : (
              filteredOrders.map((order) => {
                const nextStatus = NEXT_STATUS[order.status];
                const balance = Math.max(0, order.totalPrice - order.advancePaid);
                return (
                  <div key={order.id} className="p-4 hover:bg-canvas/40 transition-colors space-y-2.5">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-x-2 text-xs text-ink-muted">
                          <span className="font-mono font-medium text-ink">{order.orderNo}</span>
                          <span aria-hidden="true">·</span>
                          <span>Due {formatDate(order.dueDate)}</span>
                          <span aria-hidden="true">·</span>
                          <span className={`font-semibold ${STATUS_STYLE[order.status]}`}>
                            {order.status}
                          </span>
                        </div>
                        <p className="text-sm font-semibold text-ink mt-1">
                          {order.customerName}
                          {order.phone ? (
                            <span className="font-mono font-normal text-xs text-ink-muted ml-2">
                              {order.phone}
                            </span>
                          ) : null}
                        </p>
                        <p className="text-xs text-ink-secondary mt-0.5 tabular-nums">
                          {order.fridgeBrand} · {order.widthInches}&quot; × {order.depthInches}&quot; · {order.material} · Qty {order.qty}
                        </p>
                        {order.notes && (
                          <p className="text-xs text-ink-muted mt-0.5">Note: {order.notes}</p>
                        )}
                      </div>

                      <div className="sm:text-right shrink-0 tabular-nums">
                        <p className="text-sm font-mono font-semibold text-ink">
                          {formatPKR(order.totalPrice)}
                        </p>
                        <p className="text-[11px] text-ink-muted">
                          Adv: {formatPKR(order.advancePaid)} · Bal:{' '}
                          <span className={balance > 0 ? 'text-amber-700 font-medium' : 'text-emerald-700 font-medium'}>
                            {formatPKR(balance)}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-1">
                      {nextStatus && (
                        <button
                          type="button"
                          onClick={() => onUpdateOrderStatus(order.id, nextStatus)}
                          className="px-3 py-1.5 rounded-lg bg-brand-800 hover:bg-brand-900 text-white text-xs font-medium transition-colors"
                        >
                          Mark {nextStatus}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeleteOrder(order.id)}
                        aria-label={`Delete order ${order.orderNo}`}
                        className="p-1.5 rounded-lg text-ink-muted hover:text-red-700 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Ready-Made Fridge Jali & Wire Mesh Stock */}
      <section className="space-y-3">
        <div>
          <h2 className="text-base font-semibold text-ink">Ready-Made Fridge Jali &amp; Raw Mesh Stock</h2>
          <p className="text-xs text-ink-muted">Standard refrigerator shelves and galvanized wire mesh rolls on hand</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {readyJaliStock.map((item) => {
            const state = getStockState(item);
            const media = getProductImageMeta(item);
            return (
              <div key={item.id} className="rounded-2xl border border-line bg-surface overflow-hidden flex flex-col justify-between group hover:border-brand-700 transition-colors">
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
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-ink">{item.name}</h3>
                  <p className="text-xs text-ink-muted mt-0.5">
                    {item.finish} · {item.spec}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-line-subtle">
                  <span className="font-mono text-sm font-semibold text-ink tabular-nums">
                    {formatPKR(item.salePrice)}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onAdjustStock(item.id, -1)}
                      disabled={item.stock <= 0}
                      className="w-7 h-7 rounded-md border border-line hover:bg-canvas disabled:opacity-35 flex items-center justify-center"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-7 text-center font-mono text-xs font-semibold tabular-nums">
                      {item.stock}
                    </span>
                    <button
                      type="button"
                      onClick={() => onAdjustStock(item.id, 1)}
                      className="w-7 h-7 rounded-md border border-line hover:bg-canvas flex items-center justify-center"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onQuickSell(item)}
                      disabled={item.stock <= 0}
                      title="Sell from counter"
                      className="ml-1 p-1.5 rounded-lg bg-brand-800 hover:bg-brand-900 disabled:bg-line text-white"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
