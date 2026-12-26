import { InventoryItem } from '../types/store';

export function formatPKR(amount: number): string {
  return `Rs. ${Math.round(amount).toLocaleString('en-PK')}`;
}

export function formatNumber(value: number): string {
  return value.toLocaleString('en-PK');
}

export function formatDate(isoDate: string): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('en-PK', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatShortDate(isoDate: string): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('en-PK', {
    day: '2-digit',
    month: 'short',
  });
}

export function formatDateTime(isoDate: string): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleString('en-PK', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export type StockState = 'in' | 'low' | 'out';

export function getStockState(item: Pick<InventoryItem, 'stock' | 'minStock'>): StockState {
  if (item.stock <= 0) return 'out';
  if (item.stock <= item.minStock) return 'low';
  return 'in';
}

export function getStockLabel(state: StockState): string {
  if (state === 'out') return 'Out of Stock';
  if (state === 'low') return 'Low Stock';
  return 'In Stock';
}

export function exportInventoryCSV(items: InventoryItem[]): void {
  const headers = [
    'SKU',
    'Item Name',
    'Category',
    'Sub-Category',
    'Brand',
    'Finish / Material',
    'Specification',
    'Unit',
    'Cost Price (PKR)',
    'Sale Price (PKR)',
    'Stock Qty',
    'Min Stock Alert',
    'Stock Value (PKR)',
  ];

  const escapeCell = (val: string | number | undefined): string => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = items.map((item) => [
    item.sku,
    item.name,
    item.category,
    item.subCategory,
    item.brand,
    item.finish ?? '',
    item.spec ?? '',
    item.unit,
    item.costPrice,
    item.salePrice,
    item.stock,
    item.minStock,
    item.stock * item.salePrice,
  ]);

  const csv = [headers.join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `sangla-hardware-inventory-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
