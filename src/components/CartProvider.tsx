"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export interface CartItem {
  id: string;
  slug: string;
  name: string;
  image: string;
  date: string;
  adults: number;
  children: number;
  unitAdultPrice: number;
  unitChildPrice: number;
  total: number;
  deposit: number;
}

interface CartContextValue {
  items: CartItem[];
  hydrated: boolean;
  count: number;
  total: number;
  depositTotal: number;
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
}

const STORAGE_KEY = "wtgg_cart_v1";
const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as CartItem[];
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {
      setItems([]);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // almacenamiento no disponible
    }
  }, [items, hydrated]);

  const addItem = useCallback((item: CartItem) => {
    setItems((current) => {
      const exists = current.some((existing) => existing.id === item.id);
      return exists
        ? current.map((existing) => (existing.id === item.id ? item : existing))
        : [...current, item];
    });
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const value = useMemo(() => {
    return {
      items,
      hydrated,
      count: items.length,
      total: items.reduce((sum, item) => sum + item.total, 0),
      depositTotal: items.reduce((sum, item) => sum + item.deposit, 0),
      addItem,
      removeItem,
      clearCart,
    };
  }, [items, hydrated, addItem, removeItem, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart debe usarse dentro de CartProvider");
  return context;
}
