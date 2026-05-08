import Link from "next/link";

export default function Hero() {
  return (
    <section className="relative h-screen w-full overflow-hidden bg-black">
      <img
        src="/background.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover z-0"
      />

      <div className="absolute inset-0 z-10 bg-vignette" />
      <div className="absolute inset-0 z-10 bg-radial-fade" />
      <div className="absolute inset-0 z-10 bg-black/30" />

      <nav className="relative z-30 flex items-center justify-between px-8 py-6 md:px-16 md:py-8">
        <div className="font-display text-2xl tracking-[0.25em] uppercase text-white/95">
          Pet<span className="text-white/50">·</span>Sim
        </div>
        <ul className="hidden md:flex items-center gap-10 text-xs uppercase tracking-[0.22em] text-white/70">
          <li>
            <Link href="/world" className="transition-colors hover:text-white">
              World
            </Link>
          </li>
          <li>
            <Link href="/main" className="transition-colors hover:text-white">
              Companions
            </Link>
          </li>
          <li>
            <Link href="/story" className="transition-colors hover:text-white">
              Story
            </Link>
          </li>
          <li>
            <Link href="/journal" className="transition-colors hover:text-white">
              Journal
            </Link>
          </li>
          <li>
            <a
              href="https://github.com/yuriyukiyujiyolo-eng/pet-sim.fun"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-white"
            >
              GitHub
            </a>
          </li>
        </ul>
        <Link
          href="/enter"
          className="group relative overflow-hidden rounded-full border border-white/25 bg-white/5 px-5 py-2 text-[10px] uppercase tracking-[0.28em] text-white/90 backdrop-blur-md transition-all hover:border-white/60 hover:bg-white/10"
        >
          <span className="relative z-10">Enter</span>
        </Link>
      </nav>

      <div className="relative z-20 flex h-[calc(100vh-104px)] flex-col items-center justify-center px-6 text-center">
        <div
          className="mb-8 flex items-center gap-3 opacity-0 animate-fade-in"
          style={{ animationDelay: "0.2s" }}
        >
          <span className="h-px w-10 bg-white/40" />
          <span className="text-[10px] uppercase tracking-[0.4em] text-white/60">
            A Cinematic Companion
          </span>
          <span className="h-px w-10 bg-white/40" />
        </div>

        <h1
          className="font-display text-balance text-6xl font-light leading-[0.95] tracking-tight text-white opacity-0 animate-fade-up sm:text-7xl md:text-8xl lg:text-[9rem]"
          style={{ animationDelay: "0.4s" }}
        >
          Where Souls
          <br />
          <em className="not-italic text-shimmer animate-shimmer">Meet Silence</em>
        </h1>

        <p
          className="mt-8 max-w-xl text-balance text-base font-light leading-relaxed text-white/65 opacity-0 animate-fade-up md:text-lg"
          style={{ animationDelay: "0.8s" }}
        >
          Step into a world where every breath, every heartbeat, every glance
          tells a story your companion already knows.
        </p>

        <div
          className="mt-12 flex flex-col items-center gap-4 opacity-0 animate-fade-up sm:flex-row sm:gap-6"
          style={{ animationDelay: "1.1s" }}
        >
          <button className="group relative overflow-hidden rounded-full bg-white px-9 py-4 text-xs uppercase tracking-[0.3em] text-black transition-transform hover:scale-[1.02]">
            <span className="relative z-10">Begin the Journey</span>
            <span className="absolute inset-0 bg-gradient-to-r from-white via-white/80 to-white opacity-0 transition-opacity group-hover:opacity-100" />
          </button>
          <button className="group flex items-center gap-3 rounded-full border border-white/25 px-9 py-4 text-xs uppercase tracking-[0.3em] text-white/90 backdrop-blur-md transition-all hover:border-white/60 hover:bg-white/5">
            <span className="flex h-2 w-2 items-center justify-center">
              <span className="absolute h-2 w-2 animate-ping rounded-full bg-white/60" />
              <span className="h-1.5 w-1.5 rounded-full bg-white" />
            </span>
            Watch Trailer
          </button>
        </div>
      </div>

      <div
        className="absolute bottom-8 left-1/2 z-30 -translate-x-1/2 opacity-0 animate-fade-in"
        style={{ animationDelay: "1.6s" }}
      >
        <div className="flex flex-col items-center gap-3">
          <span className="text-[9px] uppercase tracking-[0.4em] text-white/40">
            Scroll
          </span>
          <div className="flex h-10 w-[1px] justify-center overflow-hidden bg-white/15">
            <span className="h-3 w-[1px] animate-scroll-hint bg-white" />
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute left-8 top-1/2 z-30 hidden -translate-y-1/2 -rotate-90 text-[10px] uppercase tracking-[0.5em] text-white/30 md:block">
        Chapter · 01
      </div>
      <div className="pointer-events-none absolute right-8 top-1/2 z-30 hidden -translate-y-1/2 rotate-90 text-[10px] uppercase tracking-[0.5em] text-white/30 md:block">
        MMXXVI
      </div>
    </section>
  );
}
