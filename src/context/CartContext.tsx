"use client";

import React, { createContext, useContext, useMemo, useState } from "react";

export type CartCatalogItem = {
  id: string;
  name: string;
  description: string;
  price: unknown;
  images: string[];
  stock: number;
  isActive: boolean;
};

type CartItem = {
  product: CartCatalogItem;
  quantity: number;
};

type CartContextValue = {
  items: CartItem[];
  addToCart: (product: CartCatalogItem) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  totalItems: number;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  // Hydrate cart from localStorage so cart survives hard refreshes.
  // localStorage schema is the same CartItem shape we keep in state.
  React.useEffect(() => {
    try {
      const raw = window.localStorage.getItem("shopping_cart");
      if (!raw) return;
      const parsed = JSON.parse(raw) as CartItem[];
      if (!Array.isArray(parsed)) return;
      // Defer state update to avoid cascading renders warnings.
      window.queueMicrotask(() => setItems(parsed));
    } catch {
      // ignore corrupt localStorage
    }
  }, []);

  // Persist cart to localStorage on every change.
  React.useEffect(() => {
    try {
      window.localStorage.setItem("shopping_cart", JSON.stringify(items));
    } catch {
      // ignore write failures
    }
  }, [items]);


  function addToCart(product: CartCatalogItem) {
    setItems((prev) => {
      const existing = prev.find((x) => x.product.id === product.id);
      if (existing) {
        return prev.map((x) =>
          x.product.id === product.id
            ? { ...x, quantity: x.quantity + 1 }
            : x
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  }

  function removeFromCart(productId: string) {
    setItems((prev) => prev.filter((x) => x.product.id !== productId));
  }

  function clearCart() {
    setItems([]);
    try {
window.localStorage.removeItem("shopping_cart");
    } catch {
      // ignore
    }
  }


  const totalItems = useMemo(() => {
    // Required: reduce() counter loop
    return items.reduce((acc, item) => acc + item.quantity, 0);
  }, [items]);

  const value: CartContextValue = {
    items,
    addToCart,
    removeFromCart,
    clearCart,
    totalItems,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}

