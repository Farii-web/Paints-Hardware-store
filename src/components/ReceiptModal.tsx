import { Printer, X } from 'lucide-react';
import { SaleRecord } from '../types/store';
import { STORE_INFO } from '../data/seedData';
import { formatDateTime, formatPKR } from '../utils/format';

interface ReceiptModalProps {
  sale: SaleRecord | null;
  onClose: () => void;
}

export function ReceiptModal({ sale, onClose }: ReceiptModalProps) {
  if (!sale) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-surface rounded-xl border border-line w-full max-w-md overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-line">
          <span className="text-sm font-semibold text-ink">Invoice {sale.invoiceNo}</span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-800 hover:bg-brand-900 text-white text-xs font-medium transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              Print
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close receipt"
              className="p-1.5 rounded-lg hover:bg-canvas text-ink-secondary"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div id="printable-receipt" className="p-6 space-y-5 bg-white text-ink">
          <div className="text-center space-y-1 border-b border-dashed border-line pb-4">
            <h3 className="text-lg font-bold tracking-tight">{STORE_INFO.name}</h3>
            <p className="font-urdu text-brand-800 text-sm">{STORE_INFO.urduName}</p>
            <p className="text-xs text-ink-muted">{STORE_INFO.address}</p>
            <p className="text-xs font-mono text-ink-muted tabular-nums">{STORE_INFO.phone}</p>
          </div>

          <div className="grid grid-cols-2 gap-y-1.5 text-xs">
            <span className="text-ink-muted">Invoice No</span>
            <span className="text-right font-mono font-medium tabular-nums">{sale.invoiceNo}</span>
            <span className="text-ink-muted">Date</span>
            <span className="text-right tabular-nums">{formatDateTime(sale.date)}</span>
            <span className="text-ink-muted">Customer</span>
            <span className="text-right font-medium">{sale.customerName}</span>
            {sale.customerPhone && (
              <>
                <span className="text-ink-muted">Phone</span>
                <span className="text-right font-mono tabular-nums">{sale.customerPhone}</span>
              </>
            )}
            <span className="text-ink-muted">Payment</span>
            <span className="text-right font-medium">{sale.paymentMethod}</span>
          </div>

          <div className="border-t border-b border-line py-3 space-y-2.5">
            <div className="grid grid-cols-12 text-[11px] font-medium text-ink-muted">
              <span className="col-span-6">Item</span>
              <span className="col-span-2 text-center">Qty</span>
              <span className="col-span-4 text-right">Amount</span>
            </div>
            {sale.items.map((line, idx) => (
              <div key={`${line.itemId}-${idx}`} className="grid grid-cols-12 gap-2 text-xs items-start">
                <div className="col-span-6 min-w-0">
                  <p className="font-medium text-ink leading-snug">{line.name}</p>
                  <p className="text-[11px] text-ink-muted font-mono tabular-nums">
                    {formatPKR(line.unitPrice)} / {line.unit}
                  </p>
                </div>
                <span className="col-span-2 text-center font-mono tabular-nums">{line.qty}</span>
                <span className="col-span-4 text-right font-mono font-medium tabular-nums">
                  {formatPKR(line.total)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between text-ink-secondary">
              <span>Subtotal</span>
              <span className="font-mono tabular-nums">{formatPKR(sale.subtotal)}</span>
            </div>
            {sale.discount > 0 && (
              <div className="flex justify-between text-ink-secondary">
                <span>Discount</span>
                <span className="font-mono tabular-nums">- {formatPKR(sale.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-base font-bold text-ink pt-2 border-t border-dashed border-line">
              <span>Total Bill</span>
              <span className="font-mono tabular-nums">{formatPKR(sale.total)}</span>
            </div>
          </div>

          {sale.notes && (
            <p className="text-[11px] text-ink-muted pt-1">Note: {sale.notes}</p>
          )}

          <p className="text-center text-[11px] text-ink-muted pt-2">
            Thank you for shopping at Sangla Paint &amp; Hardware Store.
          </p>
        </div>
      </div>
    </div>
  );
}
