import { getAvailableProducts } from "@/app/actions/products";
import CatalogGrid, { CatalogItem } from "@/components/CatalogGrid";

export default async function Home() {
  const res = await getAvailableProducts();
  
  // Clean up and serialize any non-plain database objects (like Prisma Decimals)
  const products = res.success && res.data 
    ? (res.data as Record<string, unknown>[]).map((p) => ({
        ...p,
        // If price is an object (Prisma Decimal), convert it to a plain number or string
        price: p.price && typeof p.price === "object" && "toNumber" in p.price
          ? (p.price as { toNumber: () => number }).toNumber()
          : Number(p.price || 0),
      })) as CatalogItem[]
    : [];

  return (
    <div className="flex-1 bg-zinc-50">
      <main className="mx-auto w-full max-w-7xl px-4 pb-16 pt-10">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl text-black font-semibold tracking-tight">Your Desired Items</h1>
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

        {/* Pass cleanly serialized data down to the client grid layout */}
        <CatalogGrid products={products} />
      </main>
    </div>
  );
}