export type CategoryId =
  | 'paints'
  | 'motors-drums'
  | 'doors-locks'
  | 'taps-showers'
  | 'fridge-jali'
  | 'pipes-tools';

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  shortLabel: string;
  urduLabel: string;
  description: string;
}

export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  urduHint?: string;
  category: CategoryId;
  subCategory: string;
  brand: string;
  finish?: string;
  spec?: string;
  unit: string;
  costPrice: number;
  salePrice: number;
  stock: number;
  minStock: number;
  updatedAt: string;
}

export interface SaleLineItem {
  itemId: string;
  sku: string;
  name: string;
  unit: string;
  qty: number;
  unitPrice: number;
  total: number;
}

export type PaymentMethod = 'Cash' | 'Easypaisa' | 'JazzCash' | 'Bank Transfer' | 'Credit (Udhar)';

export interface SaleRecord {
  id: string;
  invoiceNo: string;
  date: string;
  customerName: string;
  customerPhone: string;
  items: SaleLineItem[];
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: PaymentMethod;
  notes?: string;
}

export type JaliOrderStatus = 'Pending' | 'In Making' | 'Ready' | 'Delivered';

export interface FridgeJaliOrder {
  id: string;
  orderNo: string;
  customerName: string;
  phone: string;
  fridgeBrand: string;
  widthInches: number;
  depthInches: number;
  material: 'PVC Coated Steel' | 'Stainless Steel 304' | 'Powder Coated White' | 'Heavy Gauge Galvanized';
  qty: number;
  unitPrice: number;
  totalPrice: number;
  advancePaid: number;
  dueDate: string;
  status: JaliOrderStatus;
  notes?: string;
  createdAt: string;
}

export type ActiveView = 'home' | 'paints' | 'inventory' | 'taps' | 'doors' | 'jali' | 'pos' | 'sales';
