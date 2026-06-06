"use client";

import Image from "next/image";
import Link from "next/link";

import { useCart } from "@/context/CartContext";


function formatPrice(value: unknown): string {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return "—";
  return num.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export type CatalogItem = {
  id: string;
  name: string;
  description: string;
  price: unknown;
  images: string[];
  stock: number;
  isActive: boolean;
};

interface CatalogGridProps {
  products: CatalogItem[];
}

export default function CatalogGrid({ products }: CatalogGridProps) {
  const { addToCart } = useCart();

  return (
    <section className="mt-8">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3 lg:grid-cols-4">
        {products.map((p) => {
          const img = p.images?.[0] ?? "";

          return (
            <article
              key={p.id}
              className="group relative overflow-hidden rounded-3xl border border-black/5 bg-white/70 shadow-sm backdrop-blur transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-zinc-100">
                {img ? (
                  <Image
                    src={img}
                    alt={p.name}
                    width={600}
                    height={450}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs text-black/40">
                    No image
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-3 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-black line-clamp-2 text-base font-semibold tracking-tight">
                      {p.name}
                    </h2>
                    <p className="mt-1 line-clamp-2 text-sm text-black/60">
                      {p.description}
                    </p>
                  </div>

                  <div className="text-right">
                    <div className="text-sm font-semibold text-black">
                      ${formatPrice(p.price)}
                    </div>
                    <div className="mt-1 text-xs text-black/50">
                      {p.stock > 0 ? `${p.stock} in stock` : "Out of stock"}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pt-1">
                  <Link
                    href={`/products/${p.id}`}
                    className="inline-flex items-center justify-center rounded-xl border border-black/10 bg-white/60 px-3 py-2 text-sm font-medium text-black/70 transition hover:bg-white hover:text-black"
                  >
                    View
                  </Link>

                  <button
                    type="button"
                    className="inline-flex flex-1 items-center justify-center rounded-xl bg-black px-4 py-2.5 text-sm font-medium text-white transition hover:bg-black/90 disabled:cursor-not-allowed disabled:opacity-70"
                    onClick={() => addToCart(p)}
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {!products.length ? (
        <div className="mt-10 rounded-2xl border border-black/5 bg-white/60 px-6 py-10 text-center text-sm text-black/60 backdrop-blur">
          Check back soon — when products are active and in stock, they’ll appear here.
        </div>
      ) : null}
    </section>
  );
}