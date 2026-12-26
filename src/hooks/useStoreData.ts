import { useState, useEffect, useCallback } from 'react';
import {
  FridgeJaliOrder,
  InventoryItem,
  JaliOrderStatus,
  PaymentMethod,
  SaleLineItem,
  SaleRecord,
} from '../types/store';
import { INITIAL_INVENTORY, INITIAL_JALI_ORDERS, INITIAL_SALES } from '../data/seedData';

const STORAGE_KEYS = {
  inventory: 'sangla_store_inventory_v1',
  sales: 'sangla_store_sales_v1',
  jaliOrders: 'sangla_store_jali_orders_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export function useStoreData() {
  const [inventory, setInventory] = useState<InventoryItem[]>(() =>
    readStorage<InventoryItem[]>(STORAGE_KEYS.inventory, INITIAL_INVENTORY)
  );
  const [sales, setSales] = useState<SaleRecord[]>(() =>
    readStorage<SaleRecord[]>(STORAGE_KEYS.sales, INITIAL_SALES)
  );
  const [jaliOrders, setJaliOrders] = useState<FridgeJaliOrder[]>(() =>
    readStorage<FridgeJaliOrder[]>(STORAGE_KEYS.jaliOrders, INITIAL_JALI_ORDERS)
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.inventory, JSON.stringify(inventory));
    } catch {
      // ignore storage quota errors gracefully
    }
  }, [inventory]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.sales, JSON.stringify(sales));
    } catch {
      // ignore
    }
  }, [sales]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.jaliOrders, JSON.stringify(jaliOrders));
    } catch {
      // ignore
    }
  }, [jaliOrders]);

  const addInventoryItem = useCallback((item: Omit<InventoryItem, 'id' | 'updatedAt'>) => {
    const newItem: InventoryItem = {
      ...item,
      id: `inv-${Date.now()}`,
      updatedAt: new Date().toISOString(),
    };
    setInventory((prev) => [newItem, ...prev]);
    return newItem;
  }, []);

  const updateInventoryItem = useCallback((id: string, patch: Partial<InventoryItem>) => {
    setInventory((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, ...patch, updatedAt: new Date().toISOString() } : item
      )
    );
  }, []);

  const deleteInventoryItem = useCallback((id: string) => {
    setInventory((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const adjustStock = useCallback((id: string, delta: number) => {
    setInventory((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              stock: Math.max(0, item.stock + delta),
              updatedAt: new Date().toISOString(),
            }
          : item
      )
    );
  }, []);

  const recordSale = useCallback(
    (payload: {
      customerName: string;
      customerPhone: string;
      items: SaleLineItem[];
      discount: number;
      paymentMethod: PaymentMethod;
      notes?: string;
    }): SaleRecord => {
      const subtotal = payload.items.reduce((sum, line) => sum + line.total, 0);
      const safeDiscount = Math.max(0, Math.min(payload.discount, subtotal));
      const total = subtotal - safeDiscount;
      const nextNum = 2401 + sales.length;
      const newSale: SaleRecord = {
        id: `sl-${Date.now()}`,
        invoiceNo: `SP-${nextNum}`,
        date: new Date().toISOString(),
        customerName: payload.customerName.trim() || 'Walk-in Customer',
        customerPhone: payload.customerPhone.trim(),
        items: payload.items,
        subtotal,
        discount: safeDiscount,
        total,
        paymentMethod: payload.paymentMethod,
        notes: payload.notes,
      };

      setSales((prev) => [newSale, ...prev]);

      // Automatically decrement inventory stock for each sold item
      setInventory((prev) =>
        prev.map((item) => {
          const soldLine = payload.items.find((l) => l.itemId === item.id);
          if (!soldLine) return item;
          return {
            ...item,
            stock: Math.max(0, item.stock - soldLine.qty),
            updatedAt: new Date().toISOString(),
          };
        })
      );

      return newSale;
    },
    [sales.length]
  );

  const addJaliOrder = useCallback(
    (order: Omit<FridgeJaliOrder, 'id' | 'orderNo' | 'createdAt'>): FridgeJaliOrder => {
      const nextOrderNo = `JLI-${1041 + jaliOrders.length}`;
      const newOrder: FridgeJaliOrder = {
        ...order,
        id: `jo-${Date.now()}`,
        orderNo: nextOrderNo,
        createdAt: new Date().toISOString(),
      };
      setJaliOrders((prev) => [newOrder, ...prev]);
      return newOrder;
    },
    [jaliOrders.length]
  );

  const updateJaliOrderStatus = useCallback((id: string, status: JaliOrderStatus) => {
    setJaliOrders((prev) =>
      prev.map((order) => (order.id === id ? { ...order, status } : order))
    );
  }, []);

  const deleteJaliOrder = useCallback((id: string) => {
    setJaliOrders((prev) => prev.filter((order) => order.id !== id));
  }, []);

  const resetDemoData = useCallback(() => {
    setInventory(INITIAL_INVENTORY);
    setSales(INITIAL_SALES);
    setJaliOrders(INITIAL_JALI_ORDERS);
  }, []);

  return {
    inventory,
    sales,
    jaliOrders,
    addInventoryItem,
    updateInventoryItem,
    deleteInventoryItem,
    adjustStock,
    recordSale,
    addJaliOrder,
    updateJaliOrderStatus,
    deleteJaliOrder,
    resetDemoData,
  };
}
