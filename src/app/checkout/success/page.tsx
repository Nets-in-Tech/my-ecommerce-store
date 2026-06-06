import Link from "next/link";

function generateOrderId(): string {
  const n = Math.floor(10000 + Math.random() * 90000); // 5 digits
  return `#MA-${n}`;
}

export default function CheckoutSuccessPage() {
  const orderId = generateOrderId();

  return (
    <div className="flex-1 bg-zinc-50">
      <main className="mx-auto w-full max-w-7xl px-4 pb-16 pt-10">
        <div className="mx-auto max-w-xl rounded-3xl border border-black/5 bg-white/70 p-8 text-center shadow-sm backdrop-blur">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-black text-white">
            ✓
          </div>

          <h1 className="mt-5 text-3xl font-semibold tracking-tight">Order Confirmed</h1>
          <p className="mt-2 text-sm text-black/60">
            Thank you! Your order has been placed successfully (mock transaction).
          </p>

          <div className="mt-6 inline-flex items-center rounded-2xl border border-black/5 bg-white/70 px-4 py-3 text-sm font-semibold text-black/80">
            Order ID: <span className="ml-2 text-black">{orderId}</span>
          </div>

          <div className="mt-7">
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-2xl bg-black px-5 py-3 text-sm font-semibold text-white transition hover:bg-black/90"
            >
              Return to Shop
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

