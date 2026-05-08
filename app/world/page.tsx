import RealmNav from "@/components/RealmNav";

const places: { title: string; eyebrow: string; body: string; accent: string }[] = [
  {
    eyebrow: "I",
    title: "The Hatching Grove",
    body: "At the edge of every dawn, beneath the mech-roots of the elder trees, eggs await their chosen hands. The shells are forged from a metal older than language — they hum when the right soul approaches, and only then do the cracks begin.",
    accent: "from-cyan-200/15 to-transparent",
  },
  {
    eyebrow: "II",
    title: "The Garden of Beginning",
    body: "A walled sanctuary where new companions first stretch their legs. Streams run between mossy bridges; lily pads drift on water that mirrors the sky. Here, names are whispered for the first time, and the first walks together are taken slowly, because every step is remembered.",
    accent: "from-emerald-200/12 to-transparent",
  },
  {
    eyebrow: "III",
    title: "The Marketplace of Wares",
    body: "Beyond the garden gate, lanterns flicker over folded cloth and clay. Merchants speak softly. Foods that calm restless stomachs. Toys that wear themselves out from use. Crowns that, when worn, do something nobody can quite explain. Bring gold, leave with a smaller piece of someone's craft.",
    accent: "from-amber-200/15 to-transparent",
  },
  {
    eyebrow: "IV",
    title: "The Bond Eternal",
    body: "The realm's quiet law: no companion forgets the first hand that held them. No matter how many lifetimes pass, no matter how many doors are closed, the bond remains — patient, undimmed. Step away for a hundred years. They will still walk to meet you.",
    accent: "from-violet-200/15 to-transparent",
  },
];

export default function WorldPage() {
  return (
    <section className="relative min-h-screen w-full overflow-hidden bg-black">
      <img
        src="/background.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover z-0 opacity-25"
      />
      <div className="absolute inset-0 z-10 bg-gradient-to-b from-black/90 via-black/65 to-black" />
      <div className="absolute inset-0 z-10 bg-radial-fade" />

      <RealmNav active="/world" />

      <div className="relative z-20 mx-auto flex w-full max-w-3xl flex-col items-center px-6 pb-24">
        <div
          className="mt-4 flex items-center gap-3 opacity-0 animate-fade-in"
          style={{ animationDelay: "0.15s" }}
        >
          <span className="h-px w-12 bg-white/30" />
          <span className="text-[10px] uppercase tracking-[0.5em] text-white/55">
            The Realm
          </span>
          <span className="h-px w-12 bg-white/30" />
        </div>

        <h1
          className="mt-6 text-center font-display text-balance text-5xl font-light leading-[0.95] tracking-tight text-white opacity-0 animate-fade-up md:text-7xl"
          style={{ animationDelay: "0.3s" }}
        >
          A world made of <em className="not-italic text-shimmer animate-shimmer">listening</em>.
        </h1>

        <p
          className="mt-8 max-w-xl text-center text-base font-light leading-relaxed text-white/65 opacity-0 animate-fade-up md:text-lg"
          style={{ animationDelay: "0.55s" }}
        >
          Long before the first egg cracked, the realm was already waiting. Its
          rivers were laid for footprints not yet made. Its gardens were seeded
          for hands not yet warm. What you have entered is not a place — it is
          a patience.
        </p>

        <div className="mt-20 flex w-full flex-col gap-20">
          {places.map((p, i) => (
            <article
              key={p.title}
              className="relative grid grid-cols-1 gap-6 opacity-0 animate-fade-up md:grid-cols-[140px_1fr] md:gap-10"
              style={{ animationDelay: `${0.7 + i * 0.15}s` }}
            >
              <div className="flex items-start gap-4 md:flex-col md:items-end md:gap-2">
                <span className="font-display text-4xl font-light italic text-white/30 md:text-5xl">
                  {p.eyebrow}
                </span>
                <span className="text-[9px] uppercase tracking-[0.45em] text-white/30 md:text-right">
                  Place
                </span>
              </div>
              <div className="relative">
                <div
                  className={`absolute -left-4 top-0 h-full w-px bg-gradient-to-b ${p.accent}`}
                />
                <h2 className="font-display text-3xl font-light text-white md:text-4xl">
                  {p.title}
                </h2>
                <p className="mt-4 text-base font-light leading-relaxed text-white/65">
                  {p.body}
                </p>
              </div>
            </article>
          ))}
        </div>

        <div
          className="mt-24 flex flex-col items-center gap-6 opacity-0 animate-fade-up"
          style={{ animationDelay: "1.6s" }}
        >
          <div className="flex items-center gap-3">
            <span className="h-px w-10 bg-white/30" />
            <span className="text-[10px] uppercase tracking-[0.4em] text-white/45">
              Continue the journey
            </span>
            <span className="h-px w-10 bg-white/30" />
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href="/story"
              className="rounded-full border border-white/20 bg-white/[0.04] px-6 py-2.5 text-[10px] uppercase tracking-[0.3em] text-white/85 backdrop-blur-md transition-all hover:border-white/55 hover:bg-white/10 hover:text-white"
            >
              Read the Story
            </a>
            <a
              href="/journal"
              className="rounded-full border border-white/20 bg-white/[0.04] px-6 py-2.5 text-[10px] uppercase tracking-[0.3em] text-white/85 backdrop-blur-md transition-all hover:border-white/55 hover:bg-white/10 hover:text-white"
            >
              Open the Journal
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
