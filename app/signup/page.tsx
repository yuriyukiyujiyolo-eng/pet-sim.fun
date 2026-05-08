"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useGameState, type AuthProvider } from "@/lib/gameState";

const providers: { id: AuthProvider; name: string; icon: React.ReactNode }[] = [
  {
    id: "google",
    name: "Continue with Google",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <path
          fill="#EA4335"
          d="M12 10.2v3.96h5.52c-.24 1.44-1.68 4.2-5.52 4.2-3.32 0-6.04-2.76-6.04-6.16S8.68 6.04 12 6.04c1.88 0 3.16.8 3.88 1.48l2.64-2.56C16.84 3.4 14.64 2.4 12 2.4 6.72 2.4 2.4 6.72 2.4 12s4.32 9.6 9.6 9.6c5.56 0 9.24-3.92 9.24-9.4 0-.64-.08-1.12-.16-1.6H12z"
        />
      </svg>
    ),
  },
  {
    id: "github",
    name: "Continue with GitHub",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <path
          fill="currentColor"
          d="M12 2C6.48 2 2 6.58 2 12.25c0 4.53 2.87 8.37 6.84 9.72.5.1.68-.22.68-.49 0-.24-.01-.88-.01-1.73-2.78.62-3.37-1.36-3.37-1.36-.46-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.62.07-.62 1 .07 1.53 1.05 1.53 1.05.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.36-2.22-.26-4.55-1.13-4.55-5.04 0-1.11.39-2.02 1.03-2.74-.1-.26-.45-1.3.1-2.71 0 0 .84-.27 2.75 1.04A9.32 9.32 0 0 1 12 6.84c.85.004 1.71.12 2.51.34 1.91-1.31 2.75-1.04 2.75-1.04.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.74 0 3.92-2.34 4.78-4.57 5.03.36.32.68.95.68 1.92 0 1.39-.01 2.51-.01 2.85 0 .27.18.6.69.49C19.13 20.62 22 16.78 22 12.25 22 6.58 17.52 2 12 2z"
        />
      </svg>
    ),
  },
  {
    id: "apple",
    name: "Continue with Apple",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <path
          fill="currentColor"
          d="M16.37 1.43c0 1.14-.42 2.18-1.25 3.13-.99 1.13-2.2 1.78-3.5 1.68a3.5 3.5 0 0 1-.03-.42c0-1.09.49-2.27 1.34-3.19.43-.47.97-.86 1.62-1.17.65-.31 1.27-.48 1.85-.51.02.16.03.32.03.48zM21 17.4c-.5 1.14-.74 1.65-1.39 2.66-.9 1.4-2.17 3.15-3.74 3.16-1.4.01-1.76-.91-3.66-.9-1.9.01-2.3.92-3.7.91-1.57-.01-2.77-1.59-3.67-2.99C2.34 16.16 2.09 11.59 3.62 9.16c1.08-1.72 2.79-2.73 4.39-2.73 1.63 0 2.66.9 4 .9 1.3 0 2.09-.9 3.98-.9 1.42 0 2.93.78 4 2.12-3.52 1.93-2.94 6.96.01 8.85z"
        />
      </svg>
    ),
  },
];

export default function SignupPage() {
  const router = useRouter();
  const { signInWithOAuth, signInAsGuest } = useGameState();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleProvider(p: AuthProvider) {
    setError(null);
    setBusy(p);
    const result = await signInWithOAuth(p);
    if (!result.ok) {
      setBusy(null);
      setError(
        result.error === "supabase-not-configured"
          ? "Auth not configured yet — try Continue as guest."
          : `${p}: ${result.error}. Try another method or Continue as guest.`
      );
    }
    // success → Supabase will redirect to /main
  }

  async function handleGuest() {
    setError(null);
    setBusy("guest");
    const result = await signInAsGuest();
    if (!result.ok) {
      setError(`${result.error}. Continuing without sign-in.`);
    }
    router.push("/journey");
  }

  return (
    <section className="relative min-h-screen w-full overflow-hidden bg-black">
      <img
        src="/background.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover z-0 opacity-25"
      />
      <div className="absolute inset-0 z-10 bg-gradient-to-b from-black/85 via-black/70 to-black" />

      <nav className="relative z-30 flex items-center justify-between px-8 py-6 md:px-16 md:py-8">
        <Link
          href="/"
          className="font-display text-2xl tracking-[0.25em] uppercase text-white/95 transition-opacity hover:opacity-70"
        >
          Pet<span className="text-white/50">·</span>Sim
        </Link>
        <Link
          href="/enter"
          className="group flex items-center gap-3 text-[10px] uppercase tracking-[0.28em] text-white/60 transition-colors hover:text-white"
        >
          <span className="inline-block transition-transform group-hover:-translate-x-1">
            ←
          </span>
          Back
        </Link>
      </nav>

      <div className="relative z-20 flex min-h-[calc(100vh-104px)] items-center justify-center px-6">
        <div className="w-full max-w-md">
          <div
            className="mb-6 flex items-center justify-center gap-3 opacity-0 animate-fade-in"
            style={{ animationDelay: "0.2s" }}
          >
            <span className="h-px w-8 bg-white/40" />
            <span className="text-[10px] uppercase tracking-[0.4em] text-white/60">
              Begin
            </span>
            <span className="h-px w-8 bg-white/40" />
          </div>

          <h1
            className="text-center font-display text-balance text-5xl font-light leading-[1] tracking-tight text-white opacity-0 animate-fade-up md:text-6xl"
            style={{ animationDelay: "0.35s" }}
          >
            Claim your <em className="not-italic text-shimmer animate-shimmer">soul</em>.
          </h1>

          <p
            className="mt-5 text-center text-sm font-light leading-relaxed text-white/55 opacity-0 animate-fade-up"
            style={{ animationDelay: "0.55s" }}
          >
            Choose how you&rsquo;d like to enter.
          </p>

          <div
            className="mt-12 flex flex-col gap-3 opacity-0 animate-fade-up"
            style={{ animationDelay: "0.75s" }}
          >
            {providers.map((p) => {
              const isBusy = busy === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={busy !== null}
                  onClick={() => handleProvider(p.id)}
                  className="group flex items-center justify-center gap-3 rounded-full border border-white/20 bg-white/[0.04] px-6 py-4 text-sm font-light tracking-wide text-white/90 backdrop-blur-md transition-all hover:border-white/50 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {p.icon}
                  <span>{isBusy ? "Redirecting…" : p.name}</span>
                </button>
              );
            })}
          </div>

          <div
            className="mt-10 flex items-center gap-4 opacity-0 animate-fade-in"
            style={{ animationDelay: "1s" }}
          >
            <span className="h-px flex-1 bg-white/10" />
            <span className="text-[10px] uppercase tracking-[0.3em] text-white/30">
              or
            </span>
            <span className="h-px flex-1 bg-white/10" />
          </div>

          <button
            type="button"
            onClick={handleGuest}
            disabled={busy !== null}
            className="group mt-6 flex w-full items-center justify-center gap-3 rounded-full border border-dashed border-white/15 bg-transparent px-6 py-4 text-xs uppercase tracking-[0.28em] text-white/55 transition-all hover:border-white/40 hover:text-white/90 opacity-0 animate-fade-up disabled:opacity-30 disabled:cursor-not-allowed"
            style={{ animationDelay: "1.1s" }}
          >
            {busy === "guest" ? "Entering…" : "Continue as guest"}
            <span className="inline-block transition-transform group-hover:translate-x-1">
              →
            </span>
          </button>

          {error && (
            <p
              className="mt-6 rounded-2xl border border-rose-200/30 bg-rose-300/5 px-4 py-3 text-center text-[11px] font-light text-rose-100/80"
              role="alert"
            >
              {error}
            </p>
          )}

          <p
            className="mt-8 text-center text-xs font-light text-white/40 opacity-0 animate-fade-in"
            style={{ animationDelay: "1.25s" }}
          >
            Already have an account?{" "}
            <button
              type="button"
              onClick={() => handleProvider("google")}
              className="text-white/70 underline-offset-4 transition-colors hover:text-white hover:underline"
            >
              Sign in
            </button>
          </p>

          <p
            className="mt-8 text-center text-[10px] uppercase tracking-[0.25em] text-white/25 opacity-0 animate-fade-in"
            style={{ animationDelay: "1.4s" }}
          >
            By continuing you accept the terms of the realm.
          </p>
        </div>
      </div>
    </section>
  );
}
