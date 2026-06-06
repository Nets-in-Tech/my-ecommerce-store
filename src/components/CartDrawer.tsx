"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";

import { useCart } from "@/context/CartContext";
import type { CartCatalogItem } from "@/context/CartContext";

type CartDrawerProps = {
  isOpen: boolean;
  onClose: () => void;
};

function formatPrice(value: unknown): string {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return "—";
  return num.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function normalizePriceToNumber(value: unknown): number {
  if (typeof value === "number") return value;
  if (typeof value === "string") return Number(value);
  if (value && typeof value === "object" && "toNumber" in value) {
    try {
      return (value as { toNumber: () => number }).toNumber();
    } catch {
      return Number(value);
    }
  }
  return Number(value);
}

export default function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { items, addToCart, removeFromCart } = useCart();
  const [isProcessing] = useState(false);

  const subtotal = useMemo(() => {
    return items.reduce((acc, item) => {
      const priceNum = normalizePriceToNumber(item.product.price);
      if (!Number.isFinite(priceNum)) return acc;
      return acc + priceNum * item.quantity;
    }, 0);
  }, [items]);

  function decrementProduct(product: CartCatalogItem) {
    // Context only exposes removeFromCart(productId) and addToCart(product).
    // For decrement: remove item when quantity is 1, otherwise re-add (addToCart increments).
    // We implement decrement by directly deriving from current items.
    // eslint-disable-next-line react-hooks/rules-of-hooks
    // NOTE: If quantity > 1, we remove and then re-add quantity-1 times.

    const existing = items.find((x) => x.product.id === product.id);
    if (!existing) return;

    if (existing.quantity <= 1) {
      removeFromCart(product.id);
      return;
    }

    // Remove completely, then add back (quantity - 1) times.
    removeFromCart(product.id);
    for (let i = 0; i < existing.quantity - 1; i++) addToCart(product);
  }

  return (
    <>
      <div
        className={`fixed inset-0 z-50 bg-black/40 backdrop-blur-sm transition-opacity duration-200 ${
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={`fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white shadow-xl transition-transform duration-250 ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
        role="dialog"
        aria-modal="true"
        aria-label="Cart"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-black/5 px-5 py-4">
            <div>
              <div className="text-sm font-medium text-black/70">Your cart</div>
              <div className="text-lg font-semibold">{items.length ? "Items" : "Empty"}</div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-black/10 bg-white px-3 py-2 text-sm font-medium text-black/70 transition hover:bg-black/[0.02]"
            >
              Close
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-5">
            {items.length ? (
              <div className="space-y-4">
                {items.map((item) => {
                  const product = item.product;
                  const priceNum = normalizePriceToNumber(product.price);

                  return (
                    <div
                      key={product.id}
                      className="flex items-start gap-3 rounded-2xl border border-black/5 bg-white/70 p-3 shadow-sm"
                    >
                      <div className="relative h-16 w-16 overflow-hidden rounded-xl bg-zinc-100">
                        {product.images?.[0] ? (
                          <Image
                            src={product.images[0]}
                            alt={product.name}
                            fill
                            sizes="64px"
                            className="object-cover"
                          />
                        ) : null}
                      </div>

                      <div className="flex min-w-0 flex-1 flex-col gap-2">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="truncate text-sm font-semibold text-black">
                              {product.name}
                            </div>
                            <div className="mt-0.5 text-xs text-black/60">
                              ${Number.isFinite(priceNum) ? formatPrice(priceNum) : "—"}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeFromCart(product.id)}
                            className="shrink-0 text-xs font-medium text-black/50 transition hover:text-black/80"
                          >
                            Remove
                          </button>
                        </div>

                        <div className="flex items-center justify-between gap-3">
                          <div className="text-xs font-medium text-black/60">
                            Qty: <span className="font-semibold text-black">{item.quantity}</span>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={isProcessing}
                              onClick={() => decrementProduct(product)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-black/10 bg-white text-base font-semibold text-black/70 transition hover:bg-black/[0.02] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              -
                            </button>

                            <button
                              type="button"
                              disabled={isProcessing}
                              onClick={() => addToCart(product)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-black/10 bg-white text-base font-semibold text-black/70 transition hover:bg-black/[0.02] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-2xl border border-black/5 bg-white/70 p-6 text-center">
                <div className="text-sm font-medium text-black/70">Your cart is empty</div>
                <div className="mt-2 text-xs text-black/50">
                  Add something from the catalog.
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-black/5 px-5 py-5">
            <div className="flex items-center justify-between">
              <div className="text-sm font-medium text-black/60">Subtotal</div>
              <div className="text-lg font-semibold text-black">
                ${formatPrice(subtotal)}
              </div>
            </div>

            {/* Navigate to the real checkout page (client-side) */}
            <Link
              href="/checkout"
              aria-disabled={!items.length}
              onClick={(e) => {
                if (!items.length) e.preventDefault();
                onClose();
              }}
              className={`mt-4 w-full rounded-2xl px-4 py-3 text-center text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                items.length
                  ? "bg-black text-white hover:bg-black/90"
                  : "bg-black/70 text-white/80"
              }`}
            >
              Proceed to Checkout
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
}

