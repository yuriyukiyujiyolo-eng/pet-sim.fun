import Link from "next/link";

export default function EnterPage() {
  return (
    <section className="relative min-h-screen w-full overflow-hidden bg-black">
      <img
        src="/background.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover z-0 opacity-40"
      />
      <div className="absolute inset-0 z-10 bg-gradient-to-b from-black/80 via-black/60 to-black" />

      <nav className="relative z-30 flex items-center justify-between px-8 py-6 md:px-16 md:py-8">
        <Link
          href="/"
          className="font-display text-2xl tracking-[0.25em] uppercase text-white/95 transition-opacity hover:opacity-70"
        >
          Pet<span className="text-white/50">·</span>Sim
        </Link>
        <Link
          href="/"
          className="group flex items-center gap-3 text-[10px] uppercase tracking-[0.28em] text-white/60 transition-colors hover:text-white"
        >
          <span className="inline-block transition-transform group-hover:-translate-x-1">
            ←
          </span>
          Return
        </Link>
      </nav>

      <div className="relative z-20 flex min-h-[calc(100vh-104px)] flex-col items-center justify-center px-6 text-center">
        <div
          className="mb-8 flex items-center gap-3 opacity-0 animate-fade-in"
          style={{ animationDelay: "0.2s" }}
        >
          <span className="h-px w-10 bg-white/40" />
          <span className="text-[10px] uppercase tracking-[0.4em] text-white/60">
            Chapter · 02
          </span>
          <span className="h-px w-10 bg-white/40" />
        </div>

        <h1
          className="font-display text-balance text-6xl font-light leading-[0.95] tracking-tight text-white opacity-0 animate-fade-up sm:text-7xl md:text-8xl"
          style={{ animationDelay: "0.4s" }}
        >
          You have <em className="not-italic text-shimmer animate-shimmer">arrived.</em>
        </h1>

        <p
          className="mt-8 max-w-xl text-balance text-base font-light leading-relaxed text-white/65 opacity-0 animate-fade-up md:text-lg"
          style={{ animationDelay: "0.8s" }}
        >
          The world is still being written. Soon, your companion will be waiting.
        </p>

        <Link
          href="/signup"
          className="group mt-12 inline-flex items-center gap-4 rounded-full bg-white px-9 py-4 text-xs uppercase tracking-[0.3em] text-black opacity-0 animate-fade-up transition-transform hover:scale-[1.02]"
          style={{ animationDelay: "1.1s" }}
        >
          Next
          <span className="inline-block transition-transform group-hover:translate-x-1">
            →
          </span>
        </Link>
      </div>
    </section>
  );
}
