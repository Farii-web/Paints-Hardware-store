import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Maximize2,
  PackagePlus,
  Paintbrush,
  Receipt,
  Wrench,
  X,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ActiveView, CategoryId, FridgeJaliOrder, InventoryItem, SaleRecord } from '../types/store';
import { CATEGORIES, STORE_INFO } from '../data/seedData';
import { getProductImageMeta, PRODUCT_IMAGES } from '../data/productMedia';
import { formatDateTime, formatPKR, getStockLabel, getStockState } from '../utils/format';

interface HomeDashboardProps {
  inventory: InventoryItem[];
  sales: SaleRecord[];
  jaliOrders: FridgeJaliOrder[];
  onNavigate: (view: ActiveView, categoryFilter?: CategoryId | 'all' | 'low') => void;
  onOpenAddItem: () => void;
  onViewSale: (sale: SaleRecord) => void;
}

interface ShowroomDepartmentCard {
  id: string;
  title: string;
  urdu: string;
  subtitle: string;
  image: string;
  objectPosition: string;
  targetView: ActiveView;
  categoryFilter?: CategoryId;
  statsLabel: string;
  valuePKR: number;
}

export function HomeDashboard({
  inventory,
  sales,
  jaliOrders,
  onNavigate,
  onOpenAddItem,
  onViewSale,
}: HomeDashboardProps) {
  const [lightboxPhoto, setLightboxPhoto] = useState<{ src: string; title: string; caption: string } | null>(null);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const metrics = useMemo(() => {
    const totalStockValue = inventory.reduce((sum, i) => sum + i.stock * i.salePrice, 0);
    const totalCostValue = inventory.reduce((sum, i) => sum + i.stock * i.costPrice, 0);
    const estimatedProfit = Math.max(0, totalStockValue - totalCostValue);
    const totalUnits = inventory.reduce((sum, i) => sum + i.stock, 0);
    const lowStockItems = inventory.filter((i) => i.stock <= i.minStock);
    const outOfStockCount = inventory.filter((i) => i.stock <= 0).length;

    const todayKey = new Date().toISOString().slice(0, 10);
    const todaySales = sales.filter((s) => s.date.slice(0, 10) === todayKey);
    const todayRevenue = todaySales.reduce((sum, s) => sum + s.total, 0);
    const totalRevenue = sales.reduce((sum, s) => sum + s.total, 0);

    const activeJaliOrders = jaliOrders.filter((o) => o.status !== 'Delivered');
    const jaliBalanceDue = activeJaliOrders.reduce(
      (sum, o) => sum + Math.max(0, o.totalPrice - o.advancePaid),
      0
    );

    return {
      totalStockValue,
      estimatedProfit,
      totalUnits,
      lowStockItems,
      outOfStockCount,
      todaySalesCount: todaySales.length,
      todayRevenue,
      totalRevenue,
      activeJaliCount: activeJaliOrders.length,
      jaliBalanceDue,
    };
  }, [inventory, sales, jaliOrders]);

  const dailySalesData = useMemo(() => {
    const buckets: { dateKey: string; label: string; revenue: number; invoices: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateKey = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-PK', { weekday: 'short', day: 'numeric' });
      buckets.push({ dateKey, label, revenue: 0, invoices: 0 });
    }
    const map = new Map(buckets.map((b) => [b.dateKey, b]));
    sales.forEach((sale) => {
      const key = sale.date.slice(0, 10);
      const entry = map.get(key);
      if (entry) {
        entry.revenue += sale.total;
        entry.invoices += 1;
      }
    });
    return buckets;
  }, [sales]);

  const categoryBreakdown = useMemo(() => {
    return CATEGORIES.map((cat) => {
      const items = inventory.filter((i) => i.category === cat.id);
      const value = items.reduce((sum, i) => sum + i.stock * i.salePrice, 0);
      const units = items.reduce((sum, i) => sum + i.stock, 0);
      return {
        ...cat,
        skuCount: items.length,
        units,
        value,
      };
    }).sort((a, b) => b.value - a.value);
  }, [inventory]);

  const showroomGallery = useMemo<ShowroomDepartmentCard[]>(() => {
    const paints = inventory.filter((i) => i.category === 'paints');
    const motors = inventory.filter((i) => i.category === 'motors-drums');
    const taps = inventory.filter((i) => i.category === 'taps-showers' && !i.subCategory.toLowerCase().includes('shower'));
    const showers = inventory.filter((i) => i.category === 'taps-showers' && i.subCategory.toLowerCase().includes('shower'));
    const doors = inventory.filter((i) => i.category === 'doors-locks');
    const jali = inventory.filter((i) => i.category === 'fridge-jali');

    const sumVal = (arr: InventoryItem[]) => arr.reduce((s, i) => s + i.stock * i.salePrice, 0);
    const sumUnits = (arr: InventoryItem[]) => arr.reduce((s, i) => s + i.stock, 0);

    return [
      {
        id: 'dept-paints',
        title: 'Happilac Paints & Coatings',
        urdu: 'پینٹ اور ویدر شیلڈ',
        subtitle: 'Weather shield drums, emulsions, gloss enamel, putty & rollers',
        image: PRODUCT_IMAGES.paints,
        objectPosition: 'center center',
        targetView: 'paints',
        statsLabel: `${paints.length} items · ${sumUnits(paints)} packs`,
        valuePKR: sumVal(paints),
      },
      {
        id: 'dept-motors',
        title: 'Motors, Pumps & Water Drums',
        urdu: 'موٹر، پمپ اور ڈرم',
        subtitle: 'Donkey pumps, submersible motors, overhead tanks & valves',
        image: PRODUCT_IMAGES.motorsDrums,
        objectPosition: 'center center',
        targetView: 'inventory',
        categoryFilter: 'motors-drums',
        statsLabel: `${motors.length} items · ${sumUnits(motors)} units`,
        valuePKR: sumVal(motors),
      },
      {
        id: 'dept-taps',
        title: 'Designer Taps (Har Design Tutiya)',
        urdu: 'ہر ڈیزائن کی ٹوٹیاں',
        subtitle: 'Waterfall basin mixers, rose gold, swan-neck & classic bib cocks',
        image: PRODUCT_IMAGES.taps,
        objectPosition: 'center center',
        targetView: 'taps',
        statsLabel: `${taps.length} designs · ${sumUnits(taps)} pcs`,
        valuePKR: sumVal(taps),
      },
      {
        id: 'dept-showers',
        title: 'Fancy Rain & Muslim Showers',
        urdu: 'فینسی اور مسلم شاور',
        subtitle: 'Matte black rain showers, brushed gold concealed & bidet sets',
        image: PRODUCT_IMAGES.showers,
        objectPosition: 'center center',
        targetView: 'taps',
        statsLabel: `${showers.length} sets · ${sumUnits(showers)} pcs`,
        valuePKR: sumVal(showers),
      },
      {
        id: 'dept-doors',
        title: 'Door Kundiya, Stands & Locks',
        urdu: 'کنڈیاں، ڈور اسٹینڈ اور لاک',
        subtitle: 'Heavy SS & brass kundiya, hydraulic door stands, handles & locks',
        image: PRODUCT_IMAGES.doorsHardware,
        objectPosition: 'center center',
        targetView: 'doors',
        statsLabel: `${doors.length} fittings · ${sumUnits(doors)} pcs`,
        valuePKR: sumVal(doors),
      },
      {
        id: 'dept-jali',
        title: 'Custom Fridge Jali Workshop',
        urdu: 'فریج کی جالی تیار آرڈر',
        subtitle: 'Made-to-measure PVC coated & SS 304 fridge shelves & baskets',
        image: PRODUCT_IMAGES.fridgeJali,
        objectPosition: 'center center',
        targetView: 'jali',
        statsLabel: `${jali.length} stock · ${metrics.activeJaliCount} custom orders`,
        valuePKR: sumVal(jali),
      },
    ];
  }, [inventory, metrics.activeJaliCount]);

  const recentSales = sales.slice(0, 5);
  const topLowStock = metrics.lowStockItems.slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Home Heading + Real Shop Photos Showcase */}
      <section className="space-y-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between border-b border-line pb-4">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-tight text-ink text-balance leading-tight">
              {STORE_INFO.name}
            </h1>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-secondary">
              <span className="font-urdu text-brand-800 text-base font-semibold leading-none py-0.5">
                {STORE_INFO.urduName}
              </span>
              <span aria-hidden="true" className="text-ink-muted">·</span>
              <span>{STORE_INFO.address}</span>
              <span aria-hidden="true" className="text-ink-muted hidden sm:inline">·</span>
              <span className="font-mono text-xs text-ink-muted tabular-nums">{STORE_INFO.phone}</span>
            </div>
          </div>

          <p className="text-xs font-medium text-ink-muted">
            Paints · Sanitary · Motors &amp; Drums · Door Hardware · Custom Fridge Jali
          </p>
        </div>

        {/* Real Shop Photos Hero Row directly beneath the Home heading */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
          {/* Exterior Storefront Photo */}
          <figure className="md:col-span-4 relative overflow-hidden rounded-2xl border border-line bg-[#eceef2] h-[360px] lg:h-[400px] group">
            {!imgErrors.exterior ? (
              <img
                src={STORE_INFO.exteriorPhoto}
                alt="Sangla Paint & Hardware Store exterior storefront with Happilac Paints signboard"
                referrerPolicy="no-referrer"
                onError={() => setImgErrors((prev) => ({ ...prev, exterior: true }))}
                className="w-full h-full object-cover object-[50%_38%] transition-transform duration-500 group-hover:scale-[1.03]"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-brand-900 to-brand-700 text-white">
                <p className="font-display text-lg font-semibold">{STORE_INFO.name}</p>
                <p className="text-xs text-white/80 mt-1">Main Storefront · Happilac Paints</p>
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-4 pt-14 flex items-end justify-between gap-2">
              <div>
                <p className="text-white font-display font-semibold text-sm">Main Storefront</p>
                <p className="text-white/80 text-xs">Happilac Paints · Sangla Hill</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setLightboxPhoto({
                    src: STORE_INFO.exteriorPhoto,
                    title: 'Sangla Paint & Hardware Store — Exterior',
                    caption: 'Main storefront featuring Happilac Paints signage and Sangla Paint & Hardware Urdu board.',
                  })
                }
                aria-label="View full storefront photo"
                className="p-2 rounded-lg bg-white/15 hover:bg-white/30 text-white transition-colors shrink-0"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>
          </figure>

          {/* Interior Showroom Photo */}
          <figure className="md:col-span-4 relative overflow-hidden rounded-2xl border border-line bg-[#eceef2] h-[360px] lg:h-[400px] group">
            {!imgErrors.interior ? (
              <img
                src={STORE_INFO.interiorPhoto}
                alt="Sangla Paint & Hardware Store interior display of door handles, cabinet pulls, and locks"
                referrerPolicy="no-referrer"
                onError={() => setImgErrors((prev) => ({ ...prev, interior: true }))}
                className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-slate-800 to-slate-600 text-white">
                <p className="font-display text-lg font-semibold">Hardware Showroom</p>
                <p className="text-xs text-white/80 mt-1">Door Handles, Locks & Sanitary</p>
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-4 pt-14 flex items-end justify-between gap-2">
              <div>
                <p className="text-white font-display font-semibold text-sm">Hardware Showroom</p>
                <p className="text-white/80 text-xs">Door Handles, Kundiya, Locks &amp; Stands</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setLightboxPhoto({
                    src: STORE_INFO.interiorPhoto,
                    title: 'Sangla Paint & Hardware Store — Showroom',
                    caption: 'Modern interior display wall showcasing matte black, brushed gold, and chrome handles.',
                  })
                }
                aria-label="View full showroom photo"
                className="p-2 rounded-lg bg-white/15 hover:bg-white/30 text-white transition-colors shrink-0"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>
          </figure>

          {/* Dark Happilac Indigo Command Panel */}
          <div className="md:col-span-4 rounded-2xl bg-brand-950 text-white p-6 flex flex-col justify-between lg:h-[400px] border border-brand-900">
            <div className="space-y-4">
              <div>
                <p className="text-[11px] font-medium text-white/65">Store Command Desk</p>
                <h2 className="text-lg font-semibold mt-0.5 leading-snug">
                  Complete Stock &amp; Billing Control
                </h2>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1 border-t border-white/10">
                <div>
                  <p className="text-[11px] text-white/60">Stock Value</p>
                  <p className="text-base font-mono font-semibold tabular-nums mt-0.5">
                    {formatPKR(metrics.totalStockValue)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-white/60">Est. Margin</p>
                  <p className="text-base font-mono font-semibold text-emerald-300 tabular-nums mt-0.5">
                    {formatPKR(metrics.estimatedProfit)}
                  </p>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('pos')}
                  className="w-full flex items-center justify-between px-4 py-2.5 rounded-lg bg-white text-brand-950 hover:bg-slate-100 text-sm font-semibold transition-colors"
                >
                  <span className="flex items-center gap-2.5 whitespace-nowrap">
                    <Receipt className="w-4 h-4" />
                    New Counter Sale (POS)
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('paints')}
                  className="w-full flex items-center justify-between px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/18 text-white text-sm font-medium transition-colors"
                >
                  <span className="flex items-center gap-2.5 whitespace-nowrap">
                    <Paintbrush className="w-4 h-4" />
                    Paints &amp; Color Studio
                  </span>
                  <ArrowRight className="w-4 h-4 text-white/70" />
                </button>

                <button
                  type="button"
                  onClick={onOpenAddItem}
                  className="w-full flex items-center justify-between px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/18 text-white text-sm font-medium transition-colors"
                >
                  <span className="flex items-center gap-2.5 whitespace-nowrap">
                    <PackagePlus className="w-4 h-4" />
                    Add Inventory Item
                  </span>
                  <ArrowRight className="w-4 h-4 text-white/70" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('jali')}
                  className="w-full flex items-center justify-between px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/18 text-white text-sm font-medium transition-colors"
                >
                  <span className="flex items-center gap-2.5 whitespace-nowrap">
                    <Wrench className="w-4 h-4" />
                    Custom Fridge Jali Order
                  </span>
                  <ArrowRight className="w-4 h-4 text-white/70" />
                </button>
              </div>
            </div>

            <p className="text-[11px] text-white/55 pt-3 border-t border-white/10 tabular-nums">
              {inventory.length} products · {metrics.totalUnits.toLocaleString('en-PK')} total units ready
            </p>
          </div>
        </div>
      </section>

      {/* 4-Column KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-xl border border-line bg-surface p-5 space-y-1.5">
          <p className="text-xs font-medium text-ink-muted">Total Inventory Value (Retail)</p>
          <p className="text-2xl font-semibold font-mono text-ink tabular-nums">
            {formatPKR(metrics.totalStockValue)}
          </p>
          <p className="text-xs text-ink-secondary tabular-nums">
            Projected margin: {formatPKR(metrics.estimatedProfit)}
          </p>
        </div>

        <div className="rounded-xl border border-line bg-surface p-5 space-y-1.5">
          <p className="text-xs font-medium text-ink-muted">Today&apos;s Counter Sales</p>
          <p className="text-2xl font-semibold font-mono text-ink tabular-nums">
            {formatPKR(metrics.todayRevenue)}
          </p>
          <p className="text-xs text-ink-secondary tabular-nums">
            {metrics.todaySalesCount} invoice{metrics.todaySalesCount === 1 ? '' : 's'} today · {formatPKR(metrics.totalRevenue)} total
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('inventory', 'low')}
          className="text-left rounded-xl border border-line bg-surface hover:border-amber-400 p-5 space-y-1.5 transition-colors"
        >
          <p className="text-xs font-medium text-ink-muted">Low &amp; Out of Stock Alerts</p>
          <p className="text-2xl font-semibold font-mono text-amber-700 tabular-nums">
            {metrics.lowStockItems.length} Items
          </p>
          <p className="text-xs text-ink-secondary tabular-nums">
            {metrics.outOfStockCount} out of stock · Click to restock
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('jali')}
          className="text-left rounded-xl border border-line bg-surface hover:border-brand-700 p-5 space-y-1.5 transition-colors"
        >
          <p className="text-xs font-medium text-ink-muted">Custom Fridge Jali Queue</p>
          <p className="text-2xl font-semibold font-mono text-brand-800 tabular-nums">
            {metrics.activeJaliCount} Active
          </p>
          <p className="text-xs text-ink-secondary tabular-nums">
            Balance pending: {formatPKR(metrics.jaliBalanceDue)}
          </p>
        </button>
      </section>

      {/* Full Visual Product Showroom Gallery (All 6 Studio Photos) */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-ink">
              Complete Store Showroom &amp; Departments
            </h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Click any department to browse products, photos, stock levels, and fast counter billing.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('inventory', 'all')}
            className="text-xs font-semibold text-brand-800 hover:underline whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            View full stock table
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {showroomGallery.map((dept) => (
            <button
              key={dept.id}
              type="button"
              onClick={() => onNavigate(dept.targetView, dept.categoryFilter)}
              className="text-left rounded-2xl border border-line bg-surface overflow-hidden group hover:border-brand-700 transition-colors flex flex-col justify-between"
            >
              <div className="relative h-52 overflow-hidden bg-slate-100">
                <img
                  src={dept.image}
                  alt={dept.title}
                  referrerPolicy="no-referrer"
                  style={{ objectPosition: dept.objectPosition }}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-4 pt-10 flex items-end justify-between gap-2">
                  <span className="font-urdu text-white text-sm leading-none py-0.5">
                    {dept.urdu}
                  </span>
                  <span className="text-[11px] font-mono text-white/90 tabular-nums">
                    {formatPKR(dept.valuePKR)}
                  </span>
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-ink group-hover:text-brand-800 transition-colors">
                    {dept.title}
                  </h3>
                  <p className="text-xs text-ink-muted mt-1 leading-relaxed">
                    {dept.subtitle}
                  </p>
                </div>

                <div className="pt-3 border-t border-line-subtle flex items-center justify-between text-xs">
                  <span className="text-ink-secondary tabular-nums">{dept.statsLabel}</span>
                  <span className="inline-flex items-center gap-1 font-medium text-brand-800">
                    Open
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Analytics Row: 7-Day Sales Area Chart & Stock Value by Department */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 rounded-2xl border border-line bg-surface p-5">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="text-base font-semibold text-ink">Last 7 Days Sales Revenue</h2>
              <p className="text-xs text-ink-muted">Daily counter billing trend in PKR</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('sales')}
              className="text-xs font-medium text-brand-800 hover:underline whitespace-nowrap shrink-0"
            >
              View all sales
            </button>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailySalesData} margin={{ top: 8, right: 12, left: 4, bottom: 4 }}>
                <defs>
                  <linearGradient id="sanglaSalesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#242b7a" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#242b7a" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f2f5" />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#667085', fontSize: 11 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#667085', fontSize: 11 }}
                  tickFormatter={(v) => `${Math.round(v / 1000)}k`}
                  width={42}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 10,
                    border: '1px solid #e4e7ec',
                    boxShadow: '0 8px 20px rgba(16, 24, 40, 0.08)',
                    fontSize: 12,
                  }}
                  formatter={(value) => [formatPKR(Number(value ?? 0)), 'Revenue']}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#242b7a"
                  strokeWidth={2.5}
                  fill="url(#sanglaSalesGrad)"
                  activeDot={{ r: 5, fill: '#242b7a' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-line bg-surface p-5">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-ink">Stock Value by Department</h2>
            <p className="text-xs text-ink-muted">Retail value across all 6 store categories</p>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={categoryBreakdown}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 4, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f2f5" />
                <XAxis
                  type="number"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#667085', fontSize: 11 }}
                  tickFormatter={(v) => `${Math.round(v / 1000)}k`}
                />
                <YAxis
                  type="category"
                  dataKey="shortLabel"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#344054', fontSize: 11, fontWeight: 500 }}
                  width={102}
                />
                <Tooltip
                  cursor={{ fill: '#f4f5fe' }}
                  contentStyle={{
                    borderRadius: 10,
                    border: '1px solid #e4e7ec',
                    boxShadow: '0 8px 20px rgba(16, 24, 40, 0.08)',
                    fontSize: 12,
                  }}
                  formatter={(value) => [formatPKR(Number(value ?? 0)), 'Stock Value']}
                />
                <Bar dataKey="value" fill="#313a96" radius={[0, 6, 6, 0]} maxBarSize={22} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Bottom Split: Low Stock Watchlist (with thumbnails!) & Recent Invoices */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-6 rounded-2xl border border-line bg-surface overflow-hidden">
          <div className="px-5 py-4 border-b border-line flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-ink">Low Stock Watchlist</h2>
              <p className="text-xs text-ink-muted">Items requiring restock attention</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('inventory', 'low')}
              className="text-xs font-medium text-brand-800 hover:underline whitespace-nowrap shrink-0"
            >
              Restock view
            </button>
          </div>
          {topLowStock.length === 0 ? (
            <div className="p-8 text-center text-sm text-ink-muted">
              All items are stocked above minimum alert levels.
            </div>
          ) : (
            <div className="divide-y divide-line-subtle">
              {topLowStock.map((item) => {
                const state = getStockState(item);
                const media = getProductImageMeta(item);
                return (
                  <div
                    key={item.id}
                    className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-canvas/60 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={media.src}
                        alt={media.alt}
                        referrerPolicy="no-referrer"
                        style={{ objectPosition: media.objectPosition }}
                        className="w-10 h-10 rounded-lg object-cover border border-line shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-ink truncate">{item.name}</p>
                        <p className="text-xs text-ink-muted truncate">
                          {item.sku} · {item.brand}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0 tabular-nums">
                      <p className="text-sm font-mono font-medium text-ink">
                        {item.stock} <span className="text-xs text-ink-muted font-sans">/ min {item.minStock}</span>
                      </p>
                      <p
                        className={`text-xs font-medium ${
                          state === 'out' ? 'text-red-700' : 'text-amber-700'
                        }`}
                      >
                        {getStockLabel(state)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 rounded-2xl border border-line bg-surface overflow-hidden">
          <div className="px-5 py-4 border-b border-line flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-ink">Recent Counter Invoices</h2>
              <p className="text-xs text-ink-muted">Click any invoice to view or print receipt</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('sales')}
              className="text-xs font-medium text-brand-800 hover:underline whitespace-nowrap shrink-0"
            >
              Full ledger
            </button>
          </div>
          {recentSales.length === 0 ? (
            <div className="p-8 text-center text-sm text-ink-muted">
              No sales recorded yet. Create your first invoice in POS.
            </div>
          ) : (
            <div className="divide-y divide-line-subtle">
              {recentSales.map((sale) => (
                <button
                  key={sale.id}
                  type="button"
                  onClick={() => onViewSale(sale)}
                  className="w-full text-left px-5 py-3 flex items-center justify-between gap-4 hover:bg-canvas/70 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink truncate">{sale.customerName}</p>
                    <p className="text-xs text-ink-muted truncate">
                      {sale.invoiceNo} · {formatDateTime(sale.date)} · {sale.paymentMethod}
                    </p>
                  </div>
                  <div className="text-right shrink-0 tabular-nums">
                    <p className="text-sm font-mono font-semibold text-ink">
                      {formatPKR(sale.total)}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {sale.items.reduce((s, l) => s + l.qty, 0)} items
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Lightbox Modal for Shop Photos */}
      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setLightboxPhoto(null)}
        >
          <div
            className="bg-surface rounded-xl max-w-2xl w-full overflow-hidden border border-line"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-line">
              <div>
                <h3 className="text-sm font-semibold text-ink">{lightboxPhoto.title}</h3>
                <p className="text-xs text-ink-muted">{lightboxPhoto.caption}</p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                aria-label="Close photo preview"
                className="p-2 rounded-lg hover:bg-canvas text-ink-secondary"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-slate-950 flex items-center justify-center max-h-[75vh] overflow-hidden">
              <img
                src={lightboxPhoto.src}
                alt={lightboxPhoto.title}
                referrerPolicy="no-referrer"
                className="max-h-[75vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
