import Image from "next/image";

import { getProductById } from "@/app/actions/products";
import { CatalogItem } from "@/components/CatalogGrid";
import AddToCartButton from "@/components/AddToCartButton";

function formatPrice(value: unknown): string {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return "—";
  return num.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = await params;
  const id = resolvedParams.id;

  const res = await getProductById(id);

  if (!res.success || !res.data) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="w-full max-w-md rounded-2xl border border-black/5 bg-white/70 p-8 text-center shadow-sm backdrop-blur">
          <div className="text-lg font-semibold">Product not found</div>
          <div className="mt-2 text-sm text-black/60">Check the link and try again.</div>
        </div>
      </div>
    );
  }

  const product = res.data as CatalogItem;

  // Serialize safely: Prisma Decimal -> primitive
  const serializedProduct: CatalogItem = {
    ...product,
    price:
      typeof product.price === "object" &&
      product.price !== null &&
      "toNumber" in product.price
        ? (product.price as { toNumber: () => number }).toNumber()
        : Number(product.price),
  };

  const img = serializedProduct.images?.[0] ?? "";

  return (
    <div className="flex-1 bg-zinc-50">
      <main className="mx-auto w-full max-w-7xl px-4 py-10">
        <div className="grid grid-cols-1 gap-8 rounded-3xl border border-black/5 bg-white/70 p-6 shadow-sm backdrop-blur md:grid-cols-2 md:p-8">
          <div className="relative overflow-hidden rounded-2xl bg-zinc-100">
            {img ? (
              <Image
                src={img}
                alt={serializedProduct.name}
                width={1100}
                height={800}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex aspect-[4/3] items-center justify-center text-sm text-black/40">
                No image
              </div>
            )}
          </div>

          <section className="flex flex-col gap-4">
            <div>
              <div className="text-xs font-medium tracking-wide text-black/50">
                Product
              </div>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight">
                {serializedProduct.name}
              </h1>
              <div className="mt-3 text-2xl font-semibold text-black">
                ${formatPrice(serializedProduct.price)}
              </div>
              <div className="mt-1 text-sm text-black/60">
                {serializedProduct.stock > 0
                  ? `${serializedProduct.stock} in stock`
                  : "Out of stock"}
              </div>
            </div>

            <p className="text-sm leading-7 text-black/70">
              {serializedProduct.description}
            </p>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
              <AddToCartButton product={serializedProduct} />
            </div>

            <div className="mt-2 text-xs text-black/50">
              Secure checkout later — cart is stored in your browser session.
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

