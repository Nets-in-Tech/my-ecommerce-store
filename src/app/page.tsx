import Image from "next/image";
import Link from "next/link";

import { getAvailableProducts } from "@/app/actions/products";

function formatPrice(value: unknown): string {
  // backend stores as Prisma Decimal; with TS it is usually string.
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return "—";
  return num.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

type CatalogItem = {
  id: string;
  name: string;
  description: string;
  price: unknown;
  images: string[];
  stock: number;
  isActive: boolean;
};

export default async function Home() {
  const res = await getAvailableProducts();
  const products = res.success ? (res.data as CatalogItem[]) : [];

  return (
    <div className="flex-1 bg-zinc-50">
      <main className="mx-auto w-full max-w-7xl px-4 pb-16 pt-10">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Premium catalog</h1>
            <p className="mt-2 text-sm text-black/60">
              Curated picks available now — updated automatically.
            </p>
          </div>

          <div className="rounded-2xl border border-black/5 bg-white/60 px-4 py-3 text-sm text-black/70 backdrop-blur">
            {products.length ? (
              <span>
                Showing <span className="font-medium text-black">{products.length}</span> items
              </span>
            ) : (
              <span>No products available right now.</span>
            )}
          </div>
        </div>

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
                        <h2 className="line-clamp-2 text-base font-semibold tracking-tight">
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
                        href="#"
                        className="inline-flex items-center justify-center rounded-xl border border-black/10 bg-white/60 px-3 py-2 text-sm font-medium text-black/70 transition hover:bg-white hover:text-black"
                        aria-disabled="true"
                        onClick={(e) => e.preventDefault()}
                      >
                        View
                      </Link>

                      <button
                        type="button"
                        className="inline-flex flex-1 items-center justify-center rounded-xl bg-black px-4 py-2.5 text-sm font-medium text-white transition hover:bg-black/90 disabled:cursor-not-allowed disabled:opacity-70"
                        onClick={() => {
                          // UI-only action: no cart backend wired in this repo.
                          // Keep it non-blocking and stylish.
                          if (typeof window !== "undefined") {
                            // eslint-disable-next-line no-alert
                            alert("Add to Cart: cart backend not implemented yet.");
                          }
                        }}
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
      </main>
    </div>
  );
}

