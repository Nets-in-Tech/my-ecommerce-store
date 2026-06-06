"use client";

import { useMemo, useState } from "react";
import { createProduct } from "@/app/actions/products";

function SpinnerIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`animate-spin ${className}`}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-90"
        fill="currentColor"
        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
      />
    </svg>
  );
}

function normalizeImagesInput(value: string) {
  return value
    .split(/\r?\n|,/g)
    .map((s) => s.trim())
    .filter(Boolean);
}

type FormState = {
  name: string;
  description: string;
  price: string;
  images: string;
  stock: string;
  isActive: boolean;
};

const initialState: FormState = {
  name: "",
  description: "",
  price: "",
  images: "",
  stock: "",
  isActive: true,
};

export default function AdminProductsPage() {
  const [form, setForm] = useState<FormState>(initialState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const imagesPreview = useMemo(() => normalizeImagesInput(form.images).slice(0, 3), [
    form.images,
  ]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSubmitting) return;

    setError(null);
    setSuccessMessage(null);
    setIsSubmitting(true);

    try {
      const res = await createProduct({
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        images: normalizeImagesInput(form.images),
        stock: Number(form.stock),
        isActive: form.isActive,
      });

      if (!res.success) {
        setError(res.error);
        return;
      }

      setSuccessMessage("Product created successfully.");
      setForm(initialState);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex-1 px-4 py-10">
      <div className="mx-auto w-full max-w-3xl">
        <div className="mb-7 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Create product</h1>
            <p className="mt-2 text-sm text-black/60">
              Add a new item to your catalog. Image URLs are validated on the server.
            </p>
          </div>

          <form
            action="/api/admin/logout"
            method="POST"
            className="pt-1"
          >
            <button
              type="submit"
              className="text-sm font-medium text-black/70 transition hover:text-black"
            >
              Logout
            </button>
          </form>
        </div>


        <div className="rounded-2xl border border-black/5 bg-white/70 p-6 shadow-sm backdrop-blur">
          <form onSubmit={onSubmit} className="space-y-5">
            {error ? (
              <div
                className="rounded-xl border border-red-200 bg-red-50/70 px-4 py-3 text-sm text-red-700"
                role="alert"
              >
                <div className="font-medium">Couldn’t create product</div>
                <div className="mt-1 text-red-700/90">{error}</div>
              </div>
            ) : null}

            {successMessage ? (
              <div
                className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-sm text-emerald-700"
                role="status"
              >
                {successMessage}
              </div>
            ) : null}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium text-black/80">Name</span>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  className="text-black/60 mt-1 w-full rounded-xl border border-black/10 bg-white/90 px-4 py-2.5 text-sm outline-none ring-0 transition focus:border-black/20 focus:ring-2 focus:ring-black/5"
                  placeholder="e.g., Classic Sneakers"
                />
              </label>

              <label className="block">
                <span className="text-sm font-medium text-black/80">Price</span>
                <input
                  required
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.price}
                  onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                  className="text-black/60 mt-1 w-full rounded-xl border border-black/10 bg-white/90 px-4 py-2.5 text-sm outline-none ring-0 transition focus:border-black/20 focus:ring-2 focus:ring-black/5"
                  placeholder="e.g., 59.99"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-sm font-medium text-black/80">Description</span>
              <textarea
                required
                rows={5}
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                className="text-black/60 mt-1 w-full resize-none rounded-xl border border-black/10 bg-white/90 px-4 py-2.5 text-sm outline-none ring-0 transition focus:border-black/20 focus:ring-2 focus:ring-black/5"
                placeholder="Write a compelling product description (min 10 chars)."
              />
            </label>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium text-black/80">Stock</span>
                <input
                  required
                  type="number"
                  step="1"
                  min="0"
                  value={form.stock}
                  onChange={(e) => setForm((p) => ({ ...p, stock: e.target.value }))}
                  className="text-black/60 mt-1 w-full rounded-xl border border-black/10 bg-white/90 px-4 py-2.5 text-sm outline-none ring-0 transition focus:border-black/20 focus:ring-2 focus:ring-black/5"
                  placeholder="e.g., 20"
                />
              </label>

              <label className="flex items-center gap-3 rounded-xl border border-black/10 bg-white/90 px-4 py-3">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
                  className="text-black/60 h-4 w-4 rounded border-black/20 text-black/90 focus:ring-black/10"
                />
                <span className="text-sm font-medium text-black/80">Active (visible on catalog)</span>
              </label>
            </div>

            <label className="block">
              <span className="text-sm font-medium text-black/80">Image URLs</span>
              <textarea
                required
                rows={3}
                value={form.images}
                onChange={(e) => setForm((p) => ({ ...p, images: e.target.value }))}
                className="text-black/60 mt-1 w-full resize-none rounded-xl border border-black/10 bg-white/90 px-4 py-2.5 text-sm outline-none ring-0 transition focus:border-black/20 focus:ring-2 focus:ring-black/5"
                placeholder="Paste one URL per line (or comma-separated)."
              />
              {imagesPreview.length ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {imagesPreview.map((url) => (
                    <span
                      key={url}
                      className="inline-flex max-w-[12rem] items-center rounded-full border border-black/10 bg-white/60 px-3 py-1 text-xs text-black/60"
                      title={url}
                    >
                      {url.length > 22 ? `${url.slice(0, 22)}…` : url}
                    </span>
                  ))}
                </div>
              ) : null}
            </label>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className={`inline-flex w-full items-center justify-center gap-2 rounded-xl bg-black px-4 py-2.5 text-sm font-medium text-white transition hover:bg-black/90 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:bg-black ${
                  isSubmitting ? "pointer-events-none scale-[0.99] opacity-90" : ""
                }`}
              >
                {isSubmitting ? (
                  <>
                    <SpinnerIcon className="h-4 w-4 text-white" />
                    Creating…
                  </>
                ) : (
                  "Create product"
                )}
              </button>
              <p className="mt-3 text-xs text-black/50">
                Validation runs server-side using the same schema as the product actions.
              </p>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}

