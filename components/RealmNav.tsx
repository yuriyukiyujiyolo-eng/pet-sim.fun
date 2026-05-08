import Link from "next/link";

const GITHUB_URL = "https://github.com/yuriyukiyujiyolo-eng/pet-sim.fun";

const links: { href: string; label: string; external?: boolean }[] = [
  { href: "/world", label: "World" },
  { href: "/main", label: "Companion" },
  { href: "/story", label: "Story" },
  { href: "/journal", label: "Journal" },
  { href: GITHUB_URL, label: "GitHub", external: true },
];

export default function RealmNav({ active }: { active?: string }) {
  return (
    <nav className="relative z-30 flex flex-wrap items-center justify-between gap-3 px-6 py-5 md:px-12 md:py-6">
      <Link
        href="/"
        className="font-display text-2xl tracking-[0.25em] uppercase text-white/95 transition-opacity hover:opacity-70"
      >
        Pet<span className="text-white/50">·</span>Sim
      </Link>
      <ul className="flex items-center gap-5 text-[10px] uppercase tracking-[0.3em] text-white/55 sm:gap-8">
        {links.map((l) => {
          const isActive = active === l.href;
          const className = `transition-colors ${
            isActive ? "text-white" : "hover:text-white/90"
          }`;
          return (
            <li key={l.href}>
              {l.external ? (
                <a
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={className}
                >
                  {l.label}
                </a>
              ) : (
                <Link href={l.href} className={className}>
                  {l.label}
                  {isActive && (
                    <span className="mx-auto mt-1 block h-px w-6 bg-white/60" />
                  )}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
