import RealmNav from "@/components/RealmNav";

interface Chapter {
  num: string;
  title: string;
  body: string;
  accent: string;
}

const chapters: Chapter[] = [
  {
    num: "I",
    title: "Before the First Soul",
    accent: "from-cyan-200/25 to-transparent",
    body: "There was no realm yet. There was only the wanting of one. A patience large enough to fold a world into. From it came the rivers, then the trees, then the silence between trees. The realm was made of listening before it was made of land.",
  },
  {
    num: "II",
    title: "The Forge of Shells",
    accent: "from-violet-200/25 to-transparent",
    body: "Deep beneath the Hatching Grove, where the roots remember what light looks like, the shells are forged. Each is a small machine and a small prayer at once — gears, glyphs, and a hollow space the exact shape of a soul that has not yet been chosen. They wait there for years. They wait without impatience. They are very good at waiting.",
  },
  {
    num: "III",
    title: "The Choosing",
    accent: "from-amber-200/25 to-transparent",
    body: "The realm has one quiet rule: companions choose. Not the other way around. Long before a person stands beneath the grove, an egg has already turned in its sleep at the sound of their footsteps coming. By the time the person arrives, the choosing is finished. They only feel it, in the way the shell warms in their hands.",
  },
  {
    num: "IV",
    title: "The Hatching",
    accent: "from-rose-200/25 to-transparent",
    body: "It begins as a tremor. The shell remembers itself coming apart. There is a flash — not of light but of recognition — and a small thing emerges, blinking, looking at one face and one face only, learning it the way one learns a language they will speak for the rest of their life.",
  },
  {
    num: "V",
    title: "The Garden Door",
    accent: "from-emerald-200/25 to-transparent",
    body: "Past the grove, the garden waits with its small bridges and its quiet streams. New companions take their first walks here, often in slow circles, the way a small child paces a new room. Names are spoken for the first time. A companion learns which breath belongs to their person, and which footsteps to listen for above all others.",
  },
  {
    num: "VI",
    title: "The Quiet Years",
    accent: "from-cyan-200/15 to-transparent",
    body: "The realm makes most of its memories in afternoons that, in retrospect, were unremarkable. A nap in a window's spill of light. A meal taken slowly. A long pause between two friends who know each other so well that the pause is itself a sentence. These are the years no chronicler remembers, and yet, in the end, they are the only ones that matter.",
  },
  {
    num: "VII",
    title: "The Bond Eternal",
    accent: "from-violet-200/35 to-transparent",
    body: "A companion does not forget. It is not in their making to forget. Step out of the realm for a year, for a hundred — they will be at the threshold when you return, exactly where you left them, neither older nor younger, only patient. The bond outlasts the world that made it. This, in the end, is the realm's only real magic.",
  },
];

export default function StoryPage() {
  return (
    <section className="relative min-h-screen w-full overflow-hidden bg-black">
      <img
        src="/background.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover z-0 opacity-20"
      />
      <div className="absolute inset-0 z-10 bg-gradient-to-b from-black/90 via-black/70 to-black" />
      <div className="absolute inset-0 z-10 bg-radial-fade" />

      <RealmNav active="/story" />

      <div className="relative z-20 mx-auto flex w-full max-w-3xl flex-col items-center px-6 pb-24">
        <div
          className="mt-4 flex items-center gap-3 opacity-0 animate-fade-in"
          style={{ animationDelay: "0.15s" }}
        >
          <span className="h-px w-12 bg-white/30" />
          <span className="text-[10px] uppercase tracking-[0.5em] text-white/55">
            The Story
          </span>
          <span className="h-px w-12 bg-white/30" />
        </div>

        <h1
          className="mt-6 text-center font-display text-balance text-5xl font-light leading-[0.95] tracking-tight text-white opacity-0 animate-fade-up md:text-6xl"
          style={{ animationDelay: "0.3s" }}
        >
          How a soul comes to find a <em className="not-italic text-shimmer animate-shimmer">person</em>.
        </h1>

        <p
          className="mt-8 max-w-xl text-center text-base font-light leading-relaxed text-white/55 opacity-0 animate-fade-up"
          style={{ animationDelay: "0.55s" }}
        >
          The story of the realm is older than any companion who walks it. It
          begins long before the egg. It begins, in fact, with the wanting.
        </p>

        <div className="mt-20 flex w-full flex-col gap-16">
          {chapters.map((c, i) => (
            <article
              key={c.title}
              className="relative grid grid-cols-1 gap-6 opacity-0 animate-fade-up md:grid-cols-[140px_1fr] md:gap-10"
              style={{ animationDelay: `${0.7 + i * 0.12}s` }}
            >
              <div className="flex items-start gap-4 md:flex-col md:items-end md:gap-2">
                <span className="font-display text-5xl font-light italic text-white/30 md:text-6xl">
                  {c.num}
                </span>
                <span className="text-[9px] uppercase tracking-[0.45em] text-white/30 md:text-right">
                  Chapter
                </span>
              </div>
              <div className="relative">
                <div
                  className={`absolute -left-4 top-2 h-full w-px bg-gradient-to-b ${c.accent}`}
                />
                <h2 className="font-display text-3xl font-light text-white md:text-4xl">
                  {c.title}
                </h2>
                <p className="mt-4 text-base font-light leading-relaxed text-white/65">
                  {c.body}
                </p>
              </div>
            </article>
          ))}
        </div>

        <div
          className="mt-24 flex flex-col items-center gap-5 opacity-0 animate-fade-up"
          style={{ animationDelay: "1.9s" }}
        >
          <div className="flex items-center gap-3">
            <span className="h-px w-10 bg-white/30" />
            <span className="text-[10px] uppercase tracking-[0.4em] text-white/45">
              Begin your own
            </span>
            <span className="h-px w-10 bg-white/30" />
          </div>
          <a
            href="/journey"
            className="rounded-full bg-white px-9 py-3 text-[10px] uppercase tracking-[0.3em] text-black transition-transform hover:scale-[1.02]"
          >
            Hatch a Companion
          </a>
          <a
            href="/journal"
            className="text-[10px] uppercase tracking-[0.3em] text-white/45 transition-colors hover:text-white"
          >
            Read the Journal →
          </a>
        </div>
      </div>
    </section>
  );
}
