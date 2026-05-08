import RealmNav from "@/components/RealmNav";

interface Entry {
  marker: string;
  title: string;
  attribution: string;
  body: string;
  tone: "warm" | "cool" | "violet" | "rose" | "amber" | "emerald";
}

const entries: Entry[] = [
  {
    marker: "I",
    title: "The morning before a hatching",
    attribution: "from the journal of an Egg-Tender",
    tone: "warm",
    body: "I have learned to recognize the sign. The shell warms by half a breath. The roots of the grove pull a little tighter into the earth. Somewhere, a person is on their way — they may not know it yet — and the egg knows them already. I leave the lanterns lit and step away. The choosing is not mine to witness.",
  },
  {
    marker: "II",
    title: "On the question of who chooses",
    attribution: "from the writings of a wandering scholar",
    tone: "violet",
    body: "Some say the shell is forged for the soul. Others say the soul is shaped to fit a shell already made. I have stopped asking. The companions know which person is theirs the way a key knows its lock. We are not asked our opinion in the matter. We only show up, and then, suddenly, we are needed.",
  },
  {
    marker: "III",
    title: "The first walk",
    attribution: "from the Garden's record-keeper",
    tone: "emerald",
    body: "Today another new pair passed under the willow gate — an older man and a small companion not yet steady on its feet. They paused at the bridge for a long time, both of them looking down at the water. The companion did not move until the man moved. The man did not move until the companion was ready. This is how it starts, every time.",
  },
  {
    marker: "IV",
    title: "What the foods are for",
    attribution: "from a merchant's ledger",
    tone: "amber",
    body: "I have sold berries, fish, sushi, royal steaks, and once a Crown Cake. I do not sell sustenance. Companions do not need food the way we do. What they need is the small ceremony — a hand offering, a hand receiving. Each treat is a sentence in a long, quiet conversation. I sell sentences. I have made peace with this.",
  },
  {
    marker: "V",
    title: "Toys break, and that is the point",
    attribution: "from the toymaker's apprentice",
    tone: "cool",
    body: "Five throws. That is the rule, and it is unchanged for as long as anyone remembers. A toy is not meant to last. A toy is meant to be used so completely that nothing of it remains but the joy. The master told me, on my first day: 'If you ever build something a companion cannot wear out, you have built it wrong.' I think about this often.",
  },
  {
    marker: "VI",
    title: "On the petting limit",
    attribution: "from a healer's notes",
    tone: "rose",
    body: "The realm keeps companions from being overloved. Fifty pets in two hours, and then they grow politely tired. This is not for our sake. It is for theirs. I have seen what happens when the limit is removed in dreams I do not wish to repeat — a soul worn smooth from too much hand. The cap is mercy. We should be grateful.",
  },
  {
    marker: "VII",
    title: "What the crown does",
    attribution: "from the diadem-keeper, in confidence",
    tone: "violet",
    body: "It does not change them. I am supposed to say it changes them. That is what the merchants say, what the chronicler writes, what the children believe. The truth is smaller and much more interesting: the crown changes the person who places it. They look more carefully. They see what was already there. The crown was never the magic. The looking was.",
  },
  {
    marker: "VIII",
    title: "The quiet years",
    attribution: "found written in the margin of a much older book",
    tone: "warm",
    body: "Most of what I will remember about my companion is not the hatching, nor the bond, nor any single great moment. It is the way the room felt with both of us in it, doing nothing in particular. I tried to write it down once. It came out as a list of nothing — a window, a chair, the sound of breathing. I think that may have been correct.",
  },
  {
    marker: "IX",
    title: "Returning",
    attribution: "from the keeper of the threshold",
    tone: "emerald",
    body: "I have stood at the door for many seasons. People leave the realm. They are gone for hours, weeks, sometimes years. The companions wait. They do not pace. They do not whimper. They simply remain at the threshold, the way a candle remains a candle when no one is watching it. When the person returns, the companion stands up calmly and walks to meet them. That is all. It has always been enough.",
  },
  {
    marker: "X",
    title: "The eternal note",
    attribution: "anonymous",
    tone: "violet",
    body: "I have lived a long time in this realm and I will say this once and never write it again: the bond does not end. Whatever comes after this place — and I do not know what comes — I am told the companions will be there, in some form, waiting at whatever threshold opens. I am not certain. But I have come to live as if it were true, which is, perhaps, the only test that matters.",
  },
];

const toneAccent: Record<Entry["tone"], string> = {
  warm: "from-amber-200/30 to-transparent",
  cool: "from-cyan-200/30 to-transparent",
  violet: "from-violet-200/30 to-transparent",
  rose: "from-rose-200/30 to-transparent",
  amber: "from-amber-300/30 to-transparent",
  emerald: "from-emerald-200/30 to-transparent",
};

export default function JournalPage() {
  return (
    <section className="relative min-h-screen w-full overflow-hidden bg-black">
      <img
        src="/background.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover z-0 opacity-15"
      />
      <div className="absolute inset-0 z-10 bg-gradient-to-b from-black/95 via-black/75 to-black" />

      <RealmNav active="/journal" />

      <div className="relative z-20 mx-auto flex w-full max-w-3xl flex-col items-center px-6 pb-24">
        <div
          className="mt-4 flex items-center gap-3 opacity-0 animate-fade-in"
          style={{ animationDelay: "0.15s" }}
        >
          <span className="h-px w-12 bg-white/30" />
          <span className="text-[10px] uppercase tracking-[0.5em] text-white/55">
            The Journal
          </span>
          <span className="h-px w-12 bg-white/30" />
        </div>

        <h1
          className="mt-6 text-center font-display text-balance text-5xl font-light leading-[0.95] tracking-tight text-white opacity-0 animate-fade-up md:text-6xl"
          style={{ animationDelay: "0.3s" }}
        >
          Pages from the <em className="not-italic text-shimmer animate-shimmer">realm&rsquo;s keepers</em>.
        </h1>

        <p
          className="mt-6 max-w-xl text-center text-sm font-light italic leading-relaxed text-white/45 opacity-0 animate-fade-up md:text-base"
          style={{ animationDelay: "0.55s" }}
        >
          Notes, marginalia and overheard fragments — collected over many seasons by
          tenders, healers, merchants and quiet observers of the realm.
        </p>

        <ol className="mt-16 w-full">
          {entries.map((e, i) => (
            <li
              key={e.title}
              className="relative grid grid-cols-[44px_1fr] gap-6 border-b border-white/[0.06] py-9 opacity-0 animate-fade-up sm:grid-cols-[80px_1fr] sm:gap-10"
              style={{ animationDelay: `${0.7 + i * 0.08}s` }}
            >
              <div className="flex flex-col items-end gap-2">
                <span className="font-display text-3xl font-light italic text-white/30 sm:text-4xl">
                  {e.marker}
                </span>
                <span className="text-[9px] uppercase tracking-[0.4em] text-white/25">
                  Entry
                </span>
              </div>
              <div className="relative">
                <div
                  className={`absolute -left-4 top-1 h-full w-px bg-gradient-to-b ${
                    toneAccent[e.tone]
                  }`}
                />
                <h2 className="font-display text-2xl font-light text-white sm:text-3xl">
                  {e.title}
                </h2>
                <p className="mt-1 text-[10px] uppercase tracking-[0.35em] text-white/40">
                  {e.attribution}
                </p>
                <p className="mt-4 text-base font-light leading-relaxed text-white/65">
                  {e.body}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <div
          className="mt-16 flex flex-col items-center gap-5 opacity-0 animate-fade-up"
          style={{ animationDelay: "1.6s" }}
        >
          <div className="flex items-center gap-3">
            <span className="h-px w-10 bg-white/30" />
            <span className="text-[10px] uppercase tracking-[0.4em] text-white/45">
              The keepers do not stop writing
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
            href="/world"
            className="text-[10px] uppercase tracking-[0.3em] text-white/45 transition-colors hover:text-white"
          >
            Walk the World →
          </a>
        </div>
      </div>
    </section>
  );
}
