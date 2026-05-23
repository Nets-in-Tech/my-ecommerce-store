"use client";

import { useState } from "react";
import { useCart } from "@/context/CartContext";
import type { CatalogItem } from "@/components/CatalogGrid";

export default function AddToCartButton({
  product,
}: {
  product: CatalogItem;
}) {
  const { addToCart } = useCart();
  const [isAdding, setIsAdding] = useState(false);

  return (
    <button
      type="button"
      disabled={isAdding}
      onClick={() => {
        if (isAdding) return;
        setIsAdding(true);
        try {
          addToCart(product);
        } finally {
          // Keep it non-blocking; release quickly for nicer UX.
          setTimeout(() => setIsAdding(false), 250);
        }
      }}
      className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-black px-5 py-3 text-sm font-medium text-white transition hover:bg-black/90 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
    >
      {isAdding ? "Adding…" : "Add to Cart"}
    </button>
  );
}

