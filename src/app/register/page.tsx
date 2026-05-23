"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signUp } from "@/app/actions/auth";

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

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isLoading) return;

    setError(null);
    setIsLoading(true);

    try {
      const res = await signUp({
        email,
        password,
        name: name.trim() ? name : undefined,
      });

      if (!res.success) {
        setError(res.error);
        return;
      }

      router.push("/ ".replace(/\s/g, ""));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="flex-1 flex items-center justify-center px-4 py-10">
      <div
        className="w-full max-w-md rounded-2xl border border-black/5 bg-white/70 backdrop-blur px-6 py-8 shadow-sm"
        style={{ background: "rgba(255,255,255,0.78)" }}
      >
        <div className="text-center">
          <h1 className="text-2xl font-semibold tracking-tight">Create account</h1>
          <p className="mt-2 text-sm text-black/60">
            Minimal steps. Premium experience.
          </p>
        </div>

        <form onSubmit={onSubmit} className="mt-7 space-y-4">
          <div
            className={`transition-opacity duration-300 ease-out ${
              error ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
          >
            <div
              className="rounded-xl border border-red-200 bg-red-50/70 px-4 py-3 text-sm text-red-700"
              role="alert"
            >
              {error ?? ""}
            </div>
          </div>

          <label className="block">
            <span className="text-sm font-medium text-black/80">Email</span>
            <input
              required
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-xl border border-black/10 bg-white/90 px-4 py-2.5 text-sm outline-none ring-0 transition focus:border-black/20 focus:ring-2 focus:ring-black/5"
              placeholder="you@company.com"
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-black/80">Name</span>
            <input
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-black/10 bg-white/90 px-4 py-2.5 text-sm outline-none ring-0 transition focus:border-black/20 focus:ring-2 focus:ring-black/5"
              placeholder="Optional"
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-black/80">Password</span>
            <input
              required
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-xl border border-black/10 bg-white/90 px-4 py-2.5 text-sm outline-none ring-0 transition focus:border-black/20 focus:ring-2 focus:ring-black/5"
              placeholder="At least 6 characters"
            />
          </label>

          <button
            type="submit"
            disabled={isLoading}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-black px-4 py-2.5 text-sm font-medium text-white transition hover:bg-black/90 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isLoading ? (
              <>
                <SpinnerIcon className="h-4 w-4 text-white" />
                Creating...
              </>
            ) : (
              "Create account"
            )}
          </button>

          <p className="pt-2 text-center text-xs text-black/50">
            Already have an account?{" "}
            <a
              className="text-black/70 underline decoration-black/20 underline-offset-4 hover:decoration-black/40"
              href="/login"
            >
              Log in
            </a>
          </p>
        </form>
      </div>
    </main>
  );
}

