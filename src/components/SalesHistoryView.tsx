import { useMemo, useState } from 'react';
import { Printer, Search } from 'lucide-react';
import { PaymentMethod, SaleRecord } from '../types/store';
import { formatDateTime, formatPKR } from '../utils/format';

interface SalesHistoryViewProps {
  sales: SaleRecord[];
  onViewSale: (sale: SaleRecord) => void;
  onStartSale: () => void;
}

const FILTER_METHODS: Array<PaymentMethod | 'All'> = [
  'All',
  'Cash',
  'Easypaisa',
  'JazzCash',
  'Bank Transfer',
  'Credit (Udhar)',
];

export function SalesHistoryView({ sales, onViewSale, onStartSale }: SalesHistoryViewProps) {
  const [search, setSearch] = useState('');
  const [methodFilter, setMethodFilter] = useState<PaymentMethod | 'All'>('All');

  const filteredSales = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sales.filter((sale) => {
      if (methodFilter !== 'All' && sale.paymentMethod !== methodFilter) return false;
      if (!q) return true;
      return (
        sale.invoiceNo.toLowerCase().includes(q) ||
        sale.customerName.toLowerCase().includes(q) ||
        sale.customerPhone.toLowerCase().includes(q) ||
        sale.items.some((i) => i.name.toLowerCase().includes(q))
      );
    });
  }, [sales, methodFilter, search]);

  const summary = useMemo(() => {
    const totalRevenue = filteredSales.reduce((sum, s) => sum + s.total, 0);
    const totalDiscount = filteredSales.reduce((sum, s) => sum + s.discount, 0);
    const creditPending = filteredSales
      .filter((s) => s.paymentMethod === 'Credit (Udhar)')
      .reduce((sum, s) => sum + s.total, 0);
    return { totalRevenue, totalDiscount, creditPending };
  }, [filteredSales]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-line pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Sales History &amp; Ledger</h1>
          <p className="text-sm text-ink-muted mt-0.5 tabular-nums">
            {filteredSales.length} invoices recorded · Click any row to open the printable receipt
          </p>
        </div>
        <button
          type="button"
          onClick={onStartSale}
          className="px-4 py-2 rounded-lg bg-brand-800 hover:bg-brand-900 text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0"
        >
          New Counter Sale
        </button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-line bg-surface p-4 space-y-1">
          <p className="text-xs font-medium text-ink-muted">Total Sales (Filtered)</p>
          <p className="text-xl font-mono font-semibold text-ink tabular-nums">
            {formatPKR(summary.totalRevenue)}
          </p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4 space-y-1">
          <p className="text-xs font-medium text-ink-muted">Credit / Udhar Balance</p>
          <p className="text-xl font-mono font-semibold text-amber-700 tabular-nums">
            {formatPKR(summary.creditPending)}
          </p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4 space-y-1">
          <p className="text-xs font-medium text-ink-muted">Discounts Given</p>
          <p className="text-xl font-mono font-semibold text-ink-secondary tabular-nums">
            {formatPKR(summary.totalDiscount)}
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col lg:flex-row gap-3 lg:items-center lg:justify-between">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {FILTER_METHODS.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMethodFilter(m)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                methodFilter === m
                  ? 'bg-brand-800 text-white'
                  : 'bg-surface border border-line text-ink-secondary hover:bg-canvas'
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72 shrink-0">
          <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search invoice, customer, item..."
            className="w-full rounded-lg border border-line bg-surface pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-brand-800"
          />
        </div>
      </div>

      {/* Invoices Table */}
      <div className="rounded-xl border border-line bg-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[740px]">
            <thead>
              <tr className="border-b border-line bg-canvas/70 text-[11px] font-semibold text-ink-secondary">
                <th className="py-3 px-4">Invoice</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Items Sold</th>
                <th className="py-3 px-4">Payment</th>
                <th className="py-3 px-4 text-right">Total Bill</th>
                <th className="py-3 px-4 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-subtle text-sm">
              {filteredSales.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-sm text-ink-muted">
                    No matching sales invoices found.
                  </td>
                </tr>
              ) : (
                filteredSales.map((sale) => (
                  <tr
                    key={sale.id}
                    onClick={() => onViewSale(sale)}
                    className="hover:bg-canvas/60 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4">
                      <p className="font-mono text-xs font-semibold text-ink">{sale.invoiceNo}</p>
                      <p className="text-xs text-ink-muted tabular-nums">{formatDateTime(sale.date)}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-sm font-medium text-ink">{sale.customerName}</p>
                      {sale.customerPhone && (
                        <p className="text-xs font-mono text-ink-muted tabular-nums">{sale.customerPhone}</p>
                      )}
                    </td>
                    <td className="py-3 px-4 max-w-[260px]">
                      <p className="text-xs text-ink-secondary truncate">
                        {sale.items.map((l) => `${l.name} (${l.qty})`).join(', ')}
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`text-xs font-medium whitespace-nowrap ${
                          sale.paymentMethod === 'Credit (Udhar)' ? 'text-amber-700' : 'text-ink-secondary'
                        }`}
                      >
                        {sale.paymentMethod}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-sm font-semibold text-ink tabular-nums">
                      {formatPKR(sale.total)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onViewSale(sale);
                        }}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-line hover:bg-canvas text-xs font-medium text-ink-secondary"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
