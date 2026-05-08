"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

const FRAME_COUNT = 4;
const HATCH_FRAMES = ["/hatch/1.png", "/hatch/2.png", "/hatch/3.png", "/hatch/4.png"];

type Phase = "idle" | "hatching" | "exploding" | "done";

export default function JourneyPage() {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("idle");
  const [frame, setFrame] = useState(0);
  const [name, setName] = useState("");

  function startHatching() {
    if (phase !== "idle") return;
    setPhase("hatching");

    setTimeout(() => setFrame(1), 600);
    setTimeout(() => setFrame(2), 1300);
    setTimeout(() => setFrame(3), 2000);
    setTimeout(() => setPhase("exploding"), 2500);
    setTimeout(() => setPhase("done"), 3700);
  }

  const trimmedName = name.trim();

  function confirmName() {
    if (!trimmedName) return;
    router.push(`/main?name=${encodeURIComponent(trimmedName)}`);
  }

  const showHeadline = phase === "idle" || phase === "done";
  const showSprite = phase === "hatching" || phase === "exploding";

  return (
    <section className="relative min-h-screen w-full overflow-hidden bg-black">
      <img
        src="/background.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover z-0 opacity-20"
      />
      <div className="absolute inset-0 z-10 bg-gradient-to-b from-black/80 via-black/40 to-black/95" />
      <div className="absolute inset-0 z-10 bg-radial-fade" />

      <nav className="relative z-30 flex items-center justify-between px-8 py-6 md:px-16 md:py-8">
        <Link
          href="/"
          className="font-display text-2xl tracking-[0.25em] uppercase text-white/95 transition-opacity hover:opacity-70"
        >
          Pet<span className="text-white/50">·</span>Sim
        </Link>
        <div className="hidden items-center gap-3 text-[10px] uppercase tracking-[0.4em] text-white/40 md:flex">
          <span className="h-1 w-1 rounded-full bg-white/50" />
          <span>Companion · 01</span>
        </div>
      </nav>

      <div className="relative z-20 flex min-h-[calc(100vh-104px)] flex-col items-center justify-center px-6 text-center">
        <div
          className={`mb-6 flex items-center gap-3 transition-opacity duration-700 ${
            showHeadline ? "opacity-100" : "opacity-0"
          } ${phase === "idle" ? "animate-fade-in" : ""}`}
          style={phase === "idle" ? { animationDelay: "0.2s" } : undefined}
        >
          <span className="h-px w-10 bg-white/40" />
          <span className="text-[10px] uppercase tracking-[0.4em] text-white/60">
            {phase === "done" ? "A new soul has arrived" : "Your journey begins"}
          </span>
          <span className="h-px w-10 bg-white/40" />
        </div>

        <h1
          className={`font-display text-balance text-5xl font-light leading-[0.95] tracking-tight text-white transition-opacity duration-700 sm:text-6xl md:text-7xl ${
            showHeadline ? "opacity-100" : "opacity-0"
          } ${phase === "idle" ? "animate-fade-up" : ""}`}
          style={phase === "idle" ? { animationDelay: "0.4s" } : undefined}
        >
          {phase === "done" ? (
            <>
              They are <em className="not-italic text-shimmer animate-shimmer">here</em>.
            </>
          ) : (
            <>
              A soul awaits <em className="not-italic text-shimmer animate-shimmer">within</em>.
            </>
          )}
        </h1>

        <div className="relative my-12 flex h-[28rem] items-center justify-center">
          {phase === "idle" && (
            <div
              className="opacity-0 animate-fade-up"
              style={{ animationDelay: "0.7s" }}
            >
              <div className="relative animate-egg-idle">
                <div className="absolute inset-0 -z-10 animate-pulse rounded-full bg-white/5 blur-3xl" />
                <div className="absolute inset-0 -z-10 rounded-full bg-gradient-to-b from-white/10 via-transparent to-transparent blur-2xl" />
                <img
                  src="/egg.jpg"
                  alt="An unhatched egg"
                  className="relative h-72 w-72 rounded-full object-cover shadow-[0_0_120px_rgba(255,255,255,0.12)] sm:h-80 sm:w-80 md:h-96 md:w-96"
                />
                <span className="pointer-events-none absolute -inset-4 rounded-full border border-white/10" />
                <span className="pointer-events-none absolute -inset-10 rounded-full border border-white/5" />
              </div>
            </div>
          )}

          {showSprite && (
            <div
              className={`relative ${phase === "exploding" ? "animate-shake" : ""}`}
            >
              <div
                className={`absolute inset-0 -z-10 rounded-full blur-3xl transition-all duration-700 ${
                  frame >= 2 ? "bg-cyan-300/30 scale-110" : "bg-white/10"
                }`}
              />
              <div className="relative h-[28rem] aspect-[1080/1350]">
                {HATCH_FRAMES.map((src, i) => (
                  <img
                    key={src}
                    src={src}
                    alt={i === frame ? "Hatching" : ""}
                    aria-hidden={i !== frame}
                    className={`absolute inset-0 h-full w-full object-contain ${
                      frame === i ? "opacity-100" : "opacity-0"
                    }`}
                  />
                ))}
              </div>
            </div>
          )}

          {phase === "done" && <CompanionResult />}
        </div>

        {phase !== "done" && (
          <p
            className={`max-w-lg text-balance text-base font-light leading-relaxed text-white/65 transition-opacity duration-700 md:text-lg ${
              showHeadline ? "opacity-100" : "opacity-0"
            } ${phase === "idle" ? "animate-fade-up" : ""}`}
            style={phase === "idle" ? { animationDelay: "0.95s" } : undefined}
          >
            Place your hand upon the shell. What stirs inside has been waiting
            for you, and you alone.
          </p>
        )}

        {phase === "idle" && (
          <div
            className="mt-10 flex flex-col items-center gap-4 opacity-0 animate-fade-up sm:flex-row sm:gap-6"
            style={{ animationDelay: "1.2s" }}
          >
            <button
              type="button"
              onClick={startHatching}
              className="group relative overflow-hidden rounded-full bg-white px-10 py-4 text-xs uppercase tracking-[0.3em] text-black transition-transform hover:scale-[1.02]"
            >
              <span className="relative z-10">Hatch your companion</span>
            </button>
            <button
              type="button"
              className="text-[10px] uppercase tracking-[0.3em] text-white/40 transition-colors hover:text-white/80"
            >
              I'll wait a moment longer
            </button>
          </div>
        )}

        {phase === "done" && (
          <NameInput
            name={name}
            setName={setName}
            disabled={!trimmedName}
            onConfirm={confirmName}
          />
        )}
      </div>

      {phase === "exploding" && <Explosion />}
    </section>
  );
}

function Explosion() {
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40 animate-screen-flash bg-white"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-1/2 top-1/2 z-50 h-[120vmax] w-[120vmax] animate-explosion rounded-full"
        style={{
          background:
            "radial-gradient(circle at center, #ffffff 0%, #fff8c2 18%, #ffd84d 38%, #ff9d2b 58%, rgba(255,90,0,0.6) 78%, rgba(255,40,0,0) 100%)",
          filter: "blur(2px)",
          mixBlendMode: "screen",
        }}
      />
    </>
  );
}

function CompanionResult() {
  return (
    <div className="animate-result-reveal">
      <div className="relative animate-egg-idle">
        <div className="absolute inset-0 -z-10 animate-pulse rounded-full bg-amber-300/20 blur-3xl" />
        <div className="absolute inset-0 -z-10 rounded-full bg-gradient-to-b from-cyan-200/20 via-transparent to-transparent blur-2xl" />
        <img
          src="/result.png"
          alt="Your companion"
          className="relative h-80 w-80 object-contain drop-shadow-[0_0_60px_rgba(255,200,140,0.45)] sm:h-[22rem] sm:w-[22rem] md:h-[26rem] md:w-[26rem]"
        />
      </div>
    </div>
  );
}

function NameInput({
  name,
  setName,
  disabled,
  onConfirm,
}: {
  name: string;
  setName: (n: string) => void;
  disabled: boolean;
  onConfirm: () => void;
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onConfirm();
      }}
      className="mt-2 flex w-full max-w-md flex-col items-center gap-6"
    >
      <div className="flex items-center gap-3">
        <span className="h-px w-8 bg-white/30" />
        <span className="text-[10px] uppercase tracking-[0.45em] text-white/55">
          Name your companion
        </span>
        <span className="h-px w-8 bg-white/30" />
      </div>

      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="A name worthy of them..."
        maxLength={24}
        autoFocus
        spellCheck={false}
        className="w-full border-b border-white/25 bg-transparent py-3 text-center font-display text-3xl font-light tracking-wide text-white outline-none transition-colors placeholder:font-sans placeholder:text-base placeholder:font-light placeholder:italic placeholder:tracking-normal placeholder:text-white/25 focus:border-white/70"
      />

      <button
        type="submit"
        disabled={disabled}
        className="group relative overflow-hidden rounded-full bg-white px-10 py-4 text-xs uppercase tracking-[0.3em] text-black transition-all hover:scale-[1.02] disabled:cursor-not-allowed disabled:bg-white/30 disabled:text-white/40 disabled:hover:scale-100"
      >
        <span className="relative z-10">Begin together</span>
      </button>
    </form>
  );
}
