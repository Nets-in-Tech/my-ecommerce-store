"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import CartDrawer from "@/components/CartDrawer";

export default function Navbar() {
  const { totalItems } = useCart();
  const [isCartOpen, setIsCartOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-black/5 bg-white/70 backdrop-blur">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-3">
          <Link
            href="/"
            className="text-base font-semibold tracking-tight text-black transition hover:opacity-80"
          >
            Shopping
          </Link>

          <nav className="flex items-center gap-5">
            <Link
              href="/admin/products"
              className="text-sm font-medium text-black/70 transition hover:text-black"
            >
              Admin
            </Link>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="relative inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-black/80 transition hover:bg-black/5"
            >
              <span>Cart</span>

              {totalItems > 0 ? (
                <span className="grid h-6 min-w-6 place-items-center rounded-full bg-black px-1 text-xs font-semibold text-white">
                  {totalItems}
                </span>
              ) : (
                <span className="grid h-6 min-w-6 place-items-center rounded-full border border-black/15 text-xs font-semibold text-black/50">
                  0
                </span>
              )}
            </button>
          </nav>
        </div>
      </header>

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
      />
    </>
  );
}


