"use client";

import { useMemo, useState } from "react";

import { z } from "zod";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { useCart } from "@/context/CartContext";

const shippingSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  phone: z
    .string()
    .min(7, "Phone number is required")
    .max(30, "Phone number is too long"),
  email: z.string().email("Enter a valid email"),
  address: z.string().min(6, "Shipping address is required"),
});

type ShippingValues = z.infer<typeof shippingSchema>;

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

function formatMoney(amount: number): string {
  return amount.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, clearCart } = useCart();

  const [isProcessing, setIsProcessing] = useState(false);

  const [values, setValues] = useState<ShippingValues>({
    fullName: "",
    phone: "",
    email: "",
    address: "",
  });

  const [errors, setErrors] = useState<Partial<Record<keyof ShippingValues, string>>>({});

  const subtotal = useMemo(() => {
    return items.reduce((acc, item) => {
      const priceNum = normalizePriceToNumber(item.product.price);
      if (!Number.isFinite(priceNum)) return acc;
      return acc + priceNum * item.quantity;
    }, 0);
  }, [items]);

  const shippingFee = useMemo(() => {
    if (!items.length) return 0;
    return 9.99;
  }, [items.length]);

  const tax = useMemo(() => {
    if (!items.length) return 0;
    return subtotal * 0.08;
  }, [items.length, subtotal]);

  const grandTotal = useMemo(() => {
    return subtotal + shippingFee + tax;
  }, [subtotal, shippingFee, tax]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isProcessing) return;

    const parsed = shippingSchema.safeParse(values);
    if (!parsed.success) {
      const nextErrors: Partial<Record<keyof ShippingValues, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof ShippingValues;
        nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }

    if (!items.length) return;

    setErrors({});
    setIsProcessing(true);

    // 2s simulated latency before final verification
    await new Promise((r) => setTimeout(r, 2000));

    const verifyRes = await fetch("/api/checkout/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: items.map((i) => ({ id: i.product.id, quantity: i.quantity })),
      }),
    });

    if (!verifyRes.ok) {
      setIsProcessing(false);
      return;
    }

    // Transaction completed
    clearCart();
    router.push("/checkout/success");
  }

  return (
    <div className="flex-1 bg-zinc-50">
      <main className="mx-auto w-full max-w-7xl px-4 pb-16 pt-10">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Checkout</h1>
            <p className="mt-2 text-sm text-black/60">A minimalist, mock transaction flow.</p>
          </div>

          <div className="rounded-2xl border border-black/5 bg-white/60 px-4 py-3 text-sm text-black/70 backdrop-blur">
            <span>
              {items.length ? (
                <>
                  {items.reduce((acc, i) => acc + i.quantity, 0)} item(s) in cart
                </>
              ) : (
                <>Your cart is empty</>
              )}
            </span>
          </div>
        </div>

        <section className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Shipping form */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-black/5 bg-white/70 p-6 shadow-sm backdrop-blur">
              <form onSubmit={onSubmit} className="space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-semibold">Shipping Details</h2>
                    <p className="mt-1 text-sm text-black/60">We’ll use this to prepare your order.</p>
                  </div>

                  <Link
                    href="/"
                    className="text-sm font-medium text-black/60 transition hover:text-black"
                  >
                    Back to shop
                  </Link>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-black/70">Full Name</label>
                    <input
                      value={values.fullName}
                      onChange={(e) => setValues((v) => ({ ...v, fullName: e.target.value }))}
                      disabled={isProcessing}
                      className={`mt-2 w-full rounded-2xl border px-4 py-3 text-sm outline-none transition ${
                        errors.fullName ? "border-red-300 focus:border-red-300" : "border-black/10 focus:border-black/30"
                      } bg-white/80`}
                      placeholder="Jane Doe"
                      autoComplete="name"
                    />
                    {errors.fullName ? (
                      <div className="mt-1 text-xs font-medium text-red-600">{errors.fullName}</div>
                    ) : null}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-black/70">Phone</label>
                    <input
                      value={values.phone}
                      onChange={(e) => setValues((v) => ({ ...v, phone: e.target.value }))}
                      disabled={isProcessing}
                      className={`mt-2 w-full rounded-2xl border px-4 py-3 text-sm outline-none transition ${
                        errors.phone ? "border-red-300 focus:border-red-300" : "border-black/10 focus:border-black/30"
                      } bg-white/80`}
                      placeholder="+1 (555) 123-4567"
                      autoComplete="tel"
                    />
                    {errors.phone ? (
                      <div className="mt-1 text-xs font-medium text-red-600">{errors.phone}</div>
                    ) : null}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-black/70">Email</label>
                    <input
                      value={values.email}
                      onChange={(e) => setValues((v) => ({ ...v, email: e.target.value }))}
                      disabled={isProcessing}
                      className={`mt-2 w-full rounded-2xl border px-4 py-3 text-sm outline-none transition ${
                        errors.email ? "border-red-300 focus:border-red-300" : "border-black/10 focus:border-black/30"
                      } bg-white/80`}
                      placeholder="jane@example.com"
                      autoComplete="email"
                    />
                    {errors.email ? (
                      <div className="mt-1 text-xs font-medium text-red-600">{errors.email}</div>
                    ) : null}
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-black/70">Shipping Address</label>
                    <textarea
                      value={values.address}
                      onChange={(e) => setValues((v) => ({ ...v, address: e.target.value }))}
                      disabled={isProcessing}
                      className={`mt-2 min-h-[96px] w-full resize-y rounded-2xl border px-4 py-3 text-sm outline-none transition ${
                        errors.address ? "border-red-300 focus:border-red-300" : "border-black/10 focus:border-black/30"
                      } bg-white/80`}
                      placeholder="123 Market Street, Apt 4B"
                      autoComplete="street-address"
                    />
                    {errors.address ? (
                      <div className="mt-1 text-xs font-medium text-red-600">{errors.address}</div>
                    ) : null}
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={!items.length || isProcessing}
                    className="w-full rounded-2xl bg-black px-4 py-3 text-sm font-semibold text-white transition hover:bg-black/90 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isProcessing ? (
                      <span className="inline-flex items-center justify-center gap-2">
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/70 border-t-white" />
                        Processing...
                      </span>
                    ) : (
                      "Place Order"
                    )}
                  </button>
                  <div className="mt-3 text-xs text-black/50">
                    This checkout is a simulation — no payment gateway required.
                  </div>
                </div>
              </form>
            </div>
          </div>

          {/* Right: Summary */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 rounded-3xl border border-black/5 bg-white/70 p-6 shadow-sm backdrop-blur">
              <h2 className="text-base font-semibold">Order Summary</h2>
              <p className="mt-1 text-sm text-black/60">Review items and totals.</p>

              <div className="mt-5 space-y-4">
                {items.length ? (
                  items.map((item) => {
                    const priceNum = normalizePriceToNumber(item.product.price);
                    const lineTotal = Number.isFinite(priceNum) ? priceNum * item.quantity : 0;
                    return (
                      <div key={item.product.id} className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-black">{item.product.name}</div>
                          <div className="mt-1 text-xs text-black/55">Qty: {item.quantity}</div>
                        </div>
                        <div className="text-right text-sm font-semibold text-black/90">
                          ${formatMoney(lineTotal)}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="rounded-2xl border border-black/5 bg-white/60 p-5 text-center text-sm text-black/60">
                    Your cart is empty.
                  </div>
                )}
              </div>

              <div className="mt-6 border-t border-black/5 pt-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-medium text-black/60">Subtotal</div>
                  <div className="text-sm font-semibold text-black">${formatMoney(subtotal)}</div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="text-sm font-medium text-black/60">Shipping Fee</div>
                  <div className="text-sm font-semibold text-black">${formatMoney(shippingFee)}</div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="text-sm font-medium text-black/60">Tax</div>
                  <div className="text-sm font-semibold text-black">${formatMoney(tax)}</div>
                </div>

                <div className="flex items-center justify-between pt-3">
                  <div className="text-sm font-semibold text-black">Grand Total</div>
                  <div className="text-lg font-bold text-black">${formatMoney(grandTotal)}</div>
                </div>
              </div>

              <div className="mt-5 rounded-2xl border border-black/5 bg-white/60 p-4 text-xs text-black/55">
                By placing your order, you agree this is a demo checkout.
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

