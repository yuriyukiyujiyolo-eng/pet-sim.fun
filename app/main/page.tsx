"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState, MouseEvent } from "react";
import {
  MOOD_DECAY_MS,
  MOOD_DECAY_AMOUNT,
  PET_LIMIT_PER_WINDOW,
  TOY_PLAYS_PER_TOY,
  useGameState,
  xpToNextLevel,
} from "@/lib/gameState";
import { ITEMS, ITEMS_BY_ID } from "@/lib/items";

type Mode = "idle" | "pet" | "play" | "feed" | "talk";

const WALK_CYCLE = Array.from({ length: 8 }, (_, i) => `/walking/${i + 2}.png`);
const WALK_FRAME_MS = 240;
const RUN_FRAME_MS = 140;
const IDLE_BEFORE_WALK_MS = 10_000;
const WALK_SPEED_PX_PER_MS = 0.05;
const RUN_SPEED_PX_PER_MS = 0.18;
const WALK_RANGE_VW = 40;
const TALK_LINES = [
  "hums a quiet tune.",
  "listens, ears twitching.",
  "blinks slowly. Bonded.",
  "purrs deeply, content.",
  "tilts their head, curious.",
];

const actions: { id: Exclude<Mode, "idle">; label: string }[] = [
  { id: "pet", label: "Pet" },
  { id: "play", label: "Play" },
  { id: "talk", label: "Talk" },
  { id: "feed", label: "Feed" },
];

interface Heart {
  id: number;
  x: number;
  y: number;
}

let heartId = 0;

function formatDuration(ms: number) {
  if (ms <= 0) return "soon";
  const totalMin = Math.ceil(ms / 60_000);
  if (totalMin >= 60) {
    const h = Math.floor(totalMin / 60);
    const m = totalMin % 60;
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  }
  return `${totalMin}m`;
}

export default function MainPage() {
  return (
    <Suspense fallback={<MainFallback />}>
      <MainPageInner />
    </Suspense>
  );
}

function MainFallback() {
  return (
    <section className="relative min-h-screen w-full overflow-hidden bg-black">
      <img
        src="/background.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover z-0 opacity-25"
      />
      <div className="absolute inset-0 z-10 bg-gradient-to-b from-black/80 via-black/50 to-black/95" />
      <div className="relative z-20 flex min-h-screen items-center justify-center text-[10px] uppercase tracking-[0.45em] text-white/45">
        a moment...
      </div>
    </section>
  );
}

function MainPageInner() {
  const router = useRouter();
  const params = useSearchParams();
  const urlName = params.get("name")?.trim();

  const game = useGameState();
  const {
    state,
    hydrated,
    user,
    authStatus,
    levelUpFlag,
    petLimitFlag,
    toyBrokeFlag,
    petInfo,
    accessoryBoost,
    signOut,
  } = game;

  async function handleSignOut() {
    await signOut();
    window.location.replace("/");
  }

  useEffect(() => {
    if (urlName && hydrated && state.name !== urlName) {
      game.setName(urlName);
    }
  }, [urlName, hydrated, state.name, game]);

  // First-time users (no progress yet) get sent through the hatching ceremony.
  // Returning users land directly on the play screen.
  useEffect(() => {
    if (!hydrated) return;
    if (urlName) return; // arriving from /journey with a chosen name — already hatching
    const isFreshAccount =
      state.name === "Companion" &&
      state.level === 1 &&
      state.xp === 0 &&
      state.petsInWindow === 0;
    if (isFreshAccount) {
      router.replace("/journey");
    }
  }, [hydrated, urlName, state.name, state.level, state.xp, state.petsInWindow, router]);

  const displayName = hydrated ? state.name : urlName || "Companion";

  const [mode, setMode] = useState<Mode>("idle");
  const [bubble, setBubble] = useState<string | null>(null);
  const [walking, setWalking] = useState(false);
  const [walkFrame, setWalkFrame] = useState(0);
  const [posX, setPosX] = useState(0);
  const [facing, setFacing] = useState<1 | -1>(1);

  const [hearts, setHearts] = useState<Heart[]>([]);
  const [petCount, setPetCount] = useState(0);

  const [ballX, setBallX] = useState<number>(40);
  const [ballThrown, setBallThrown] = useState(false);
  const [fetchCount, setFetchCount] = useState(0);

  const [flyingTreat, setFlyingTreat] = useState<{
    emoji: string;
    fromX: number;
    fromY: number;
  } | null>(null);
  const [munching, setMunching] = useState(false);
  const [feedCount, setFeedCount] = useState(0);

  const [levelUpToast, setLevelUpToast] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const posRef = useRef(0);
  const dirRef = useRef<1 | -1>(-1);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const cycleSpeed = mode === "play" && ballThrown ? RUN_FRAME_MS : WALK_FRAME_MS;
  const showWalkSprite = (mode === "idle" && walking) || (mode === "play" && ballThrown);

  function showToast(msg: string, ms = 2200) {
    setToast(msg);
    setTimeout(() => setToast((t) => (t === msg ? null : t)), ms);
  }

  useEffect(() => {
    if (levelUpFlag === 0) return;
    setLevelUpToast(state.level);
    const t = setTimeout(() => setLevelUpToast(null), 3500);
    return () => clearTimeout(t);
  }, [levelUpFlag, state.level]);

  useEffect(() => {
    if (petLimitFlag === 0) return;
    showToast(
      `${displayName} is tired of pets · resets in ${formatDuration(petInfo.resetsInMs)}`
    );
  }, [petLimitFlag]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (toyBrokeFlag === 0) return;
    showToast("the toy broke from joy · find another");
  }, [toyBrokeFlag]);

  // Mood decay while idle
  useEffect(() => {
    if (mode !== "idle" || !hydrated) return;
    const id = setInterval(() => {
      game.adjustStat("mood", -MOOD_DECAY_AMOUNT);
    }, MOOD_DECAY_MS);
    return () => clearInterval(id);
  }, [mode, hydrated, game]);

  useEffect(() => {
    if (mode !== "idle") {
      setWalking(false);
      return;
    }
    const t = setTimeout(() => setWalking(true), IDLE_BEFORE_WALK_MS);
    return () => clearTimeout(t);
  }, [mode]);

  useEffect(() => {
    if (!showWalkSprite) {
      setWalkFrame(0);
      return;
    }
    const id = setInterval(() => {
      setWalkFrame((f) => (f + 1) % WALK_CYCLE.length);
    }, cycleSpeed);
    return () => clearInterval(id);
  }, [showWalkSprite, cycleSpeed]);

  useEffect(() => {
    if (mode !== "idle" || !walking) return;
    let raf = 0;
    let last = performance.now();
    let limitPx = (window.innerWidth * WALK_RANGE_VW) / 100;
    const onResize = () => {
      limitPx = (window.innerWidth * WALK_RANGE_VW) / 100;
    };
    window.addEventListener("resize", onResize);

    const tick = (now: number) => {
      const dt = Math.min(now - last, 64);
      last = now;
      posRef.current += dirRef.current * WALK_SPEED_PX_PER_MS * dt;
      if (posRef.current >= limitPx) {
        posRef.current = limitPx;
        dirRef.current = -1;
        setFacing(1);
      } else if (posRef.current <= -limitPx) {
        posRef.current = -limitPx;
        dirRef.current = 1;
        setFacing(-1);
      }
      setPosX(posRef.current);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, [mode, walking]);

  useEffect(() => {
    if (mode !== "play" || !ballThrown) return;
    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(now - last, 64);
      last = now;
      const diff = ballX - posRef.current;

      if (Math.abs(diff) < 10) {
        setFetchCount((c) => c + 1);
        game.adjustStat("mood", +3);
        game.adjustStat("energy", -3);
        game.addGold(state.level * 3);
        game.addXp(Math.round(12 * accessoryBoost.xpMultiplier));
        game.consumePlayCharge();
        setBallThrown(false);
        setBallX(posRef.current + (facing === -1 ? 50 : -50));
        return;
      }

      const dir: 1 | -1 = diff > 0 ? 1 : -1;
      posRef.current += dir * RUN_SPEED_PX_PER_MS * dt;
      dirRef.current = dir;
      setFacing(dir === 1 ? -1 : 1);
      setPosX(posRef.current);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [mode, ballThrown, ballX, facing, game, state.level, accessoryBoost.xpMultiplier]);

  function handleStageClick(e: MouseEvent<HTMLDivElement>) {
    if (mode !== "pet" && mode !== "play") return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top;

    if (mode === "pet") {
      const result = game.attemptPet();
      if (!result.ok) return;
      const id = ++heartId;
      setHearts((h) => [...h, { id, x, y }]);
      setPetCount((c) => c + 1);
      game.adjustStat("bond", +1);
      game.adjustStat("mood", +1);
      game.addGold(state.level);
      game.addXp(5);
      setTimeout(() => setHearts((h) => h.filter((heart) => heart.id !== id)), 1400);
    } else if (mode === "play") {
      if (!state.activeToy || state.activeToy.charges <= 0) {
        const result = game.activateToy();
        if (!result.ok) {
          showToast("no toys · visit the marketplace");
          return;
        }
      }
      const limit = rect.width * 0.4;
      const clamped = Math.max(-limit, Math.min(limit, x));
      setBallX(clamped);
      setBallThrown(true);
    }
  }

  function useFood(itemId: string, originEl: HTMLElement) {
    if (flyingTreat) return;
    const item = ITEMS_BY_ID[itemId];
    if (!item || item.category !== "food") return;
    const consumed = game.consumeItem(itemId);
    if (!consumed) return;
    triggerTreatFly(item.emoji, originEl);
    setFeedCount((c) => c + 1);
    setTimeout(() => {
      if (item.effect) {
        game.adjustStat(item.effect.stat, item.effect.amount);
      }
      game.adjustStat("mood", +1);
      game.addGold(state.level * 2);
      game.addXp(Math.round(8 * accessoryBoost.xpMultiplier));
    }, 700);
  }

  function useBoost(itemId: string, originEl: HTMLElement) {
    if (flyingTreat) return;
    const item = ITEMS_BY_ID[itemId];
    if (!item || item.category !== "boost" || !item.effect) return;
    const consumed = game.consumeItem(itemId);
    if (!consumed) return;
    triggerTreatFly(item.emoji, originEl);
    setTimeout(() => {
      game.adjustStat(item.effect!.stat, item.effect!.amount);
      game.addXp(Math.round(6 * accessoryBoost.xpMultiplier));
    }, 700);
  }

  function startPlayWithToy(toyId: string) {
    if (state.activeToy && state.activeToy.charges > 0) {
      showToast(
        `${ITEMS_BY_ID[state.activeToy.id]?.name ?? "current toy"} still has plays left`
      );
      setMode("play");
      setBallX(posRef.current + 50);
      setBallThrown(false);
      return;
    }
    const result = game.activateToy(toyId);
    if (!result.ok) {
      showToast("couldn't activate that toy");
      return;
    }
    setMode("play");
    setBallX(posRef.current + 50);
    setBallThrown(false);
  }

  function triggerTreatFly(emoji: string, originEl: HTMLElement) {
    const stage = stageRef.current?.getBoundingClientRect();
    const origin = originEl.getBoundingClientRect();
    if (!stage) return;
    const fromX = origin.left + origin.width / 2 - (stage.left + stage.width / 2);
    const fromY = origin.top + origin.height / 2 - stage.top;
    setFlyingTreat({ emoji, fromX, fromY });
    setTimeout(() => {
      setFlyingTreat(null);
      setMunching(true);
      setTimeout(() => setMunching(false), 600);
    }, 700);
  }

  function setActiveMode(m: Exclude<Mode, "idle">) {
    if (m === "talk") {
      const line = TALK_LINES[Math.floor(Math.random() * TALK_LINES.length)];
      setMode("talk");
      setBubble(`${displayName} ${line}`);
      game.adjustStat("bond", +1);
      game.addGold(state.level);
      game.addXp(Math.round(3 * accessoryBoost.xpMultiplier));
      setTimeout(() => {
        setMode((cur) => (cur === "talk" ? "idle" : cur));
        setBubble(null);
      }, 2400);
      return;
    }
    setMode((prev) => {
      if (prev === m) {
        if (m === "play") setBallThrown(false);
        return "idle";
      }
      if (m === "play") {
        if (!state.activeToy || state.activeToy.charges <= 0) {
          const result = game.activateToy();
          if (!result.ok) {
            showToast("no toys · visit the marketplace");
            return prev;
          }
        }
        setBallX(posRef.current + 50);
        setBallThrown(false);
      }
      return m;
    });
  }

  const foodEntries = ITEMS.filter(
    (i) => i.category === "food" && (state.inventory[i.id] || 0) > 0
  ).map((i) => ({ item: i, count: state.inventory[i.id] }));

  const boostEntries = ITEMS.filter(
    (i) => i.category === "boost" && (state.inventory[i.id] || 0) > 0
  ).map((i) => ({ item: i, count: state.inventory[i.id] }));

  const toyEntries = ITEMS.filter(
    (i) => i.category === "toy" && (state.inventory[i.id] || 0) > 0
  ).map((i) => ({ item: i, count: state.inventory[i.id] }));

  const accessoryEntries = ITEMS.filter(
    (i) => i.category === "accessory" && (state.inventory[i.id] || 0) > 0
  ).map((i) => ({ item: i, count: state.inventory[i.id] }));

  const hasAnyConsumable = boostEntries.length + toyEntries.length + accessoryEntries.length > 0;

  const xpNeeded = xpToNextLevel(state.level);
  const equippedItem = state.equippedAccessory
    ? ITEMS_BY_ID[state.equippedAccessory]
    : null;
  const totalGoldRate = state.level + accessoryBoost.passiveGoldBonus;

  return (
    <section className="relative min-h-screen w-full overflow-hidden bg-black">
      <img
        src="/background.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover z-0 opacity-35"
      />
      <div className="absolute inset-0 z-10 bg-gradient-to-b from-black/70 via-black/30 to-black/95" />
      <div className="absolute inset-0 z-10 bg-radial-fade" />

      {levelUpToast !== null && (
        <div className="pointer-events-none fixed left-1/2 top-24 z-50 -translate-x-1/2 animate-fade-up">
          <div className="rounded-full border border-amber-200/40 bg-gradient-to-r from-amber-300/20 via-amber-200/30 to-amber-300/20 px-8 py-3 text-center backdrop-blur-md shadow-[0_0_60px_rgba(255,200,80,0.45)]">
            <div className="text-[10px] uppercase tracking-[0.45em] text-amber-100/80">
              Level Up
            </div>
            <div className="font-display text-2xl text-white">
              {displayName} reached level {levelUpToast}
            </div>
            <div className="text-[10px] uppercase tracking-[0.3em] text-amber-100/60">
              +25 gold awarded
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="pointer-events-none fixed left-1/2 top-24 z-50 -translate-x-1/2 animate-fade-up">
          <div className="rounded-full border border-rose-200/40 bg-gradient-to-r from-rose-300/15 via-rose-200/25 to-rose-300/15 px-7 py-2.5 text-sm font-light text-white backdrop-blur-md shadow-[0_0_40px_rgba(255,180,180,0.3)]">
            {toast}
          </div>
        </div>
      )}

      <nav className="relative z-30 flex flex-wrap items-center justify-between gap-3 px-6 py-5 md:px-12 md:py-6">
        <Link
          href="/"
          className="font-display text-2xl tracking-[0.25em] uppercase text-white/95 transition-opacity hover:opacity-70"
        >
          Pet<span className="text-white/50">·</span>Sim
        </Link>

        <div className="flex flex-wrap items-center gap-3 md:gap-4">
          <StatusPill
            icon="◆"
            label="Gold"
            value={state.gold}
            sub={`+${totalGoldRate}/2s`}
            tint="amber"
          />
          <StatusPill icon="✦" label="Level" value={state.level} tint="cyan" />
          {equippedItem && (
            <div className="flex items-center gap-2 rounded-full border border-violet-200/30 bg-gradient-to-r from-violet-200/15 to-fuchsia-300/5 px-3 py-1.5 backdrop-blur-md">
              <span className="text-base">{equippedItem.emoji}</span>
              <span className="hidden text-[9px] uppercase tracking-[0.3em] text-violet-100/80 sm:inline">
                {equippedItem.name}
              </span>
            </div>
          )}
          <Link
            href="/marketplace"
            className="group flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-4 py-2 text-[10px] uppercase tracking-[0.3em] text-white/85 backdrop-blur-md transition-all hover:border-white/55 hover:bg-white/10 hover:text-white"
          >
            <span className="text-base">🛍</span>
            <span className="hidden sm:inline">Marketplace</span>
          </Link>
          <div className="hidden text-right md:block">
            <div className="text-[9px] uppercase tracking-[0.4em] text-white/40">
              Companion
            </div>
            <div className="font-display text-lg text-white/95">{displayName}</div>
          </div>
          <AuthBadge
            authStatus={authStatus}
            email={user?.email ?? null}
            onSignOut={handleSignOut}
          />
        </div>
      </nav>

      <div className="relative z-20 flex min-h-[calc(100vh-92px)] flex-col items-center px-4">
        <div className="mt-2 flex w-full max-w-md flex-col gap-1.5">
          <div className="flex items-center justify-between text-[9px] uppercase tracking-[0.35em] text-white/45">
            <span>XP</span>
            <span>
              {state.xp} / {xpNeeded}
            </span>
          </div>
          <div className="h-px w-full bg-white/10">
            <div
              className="h-px bg-gradient-to-r from-cyan-300/80 to-violet-300/60 transition-all duration-500"
              style={{ width: `${(state.xp / xpNeeded) * 100}%` }}
            />
          </div>
        </div>

        <div
          className="mt-4 flex flex-col items-center gap-1 opacity-0 animate-fade-in"
          style={{ animationDelay: "0.2s" }}
        >
          <div className="flex items-center gap-3">
            <span className="h-px w-10 bg-white/30" />
            <span className="text-[10px] uppercase tracking-[0.4em] text-white/55">
              {modeLabel(mode, { petCount, fetchCount, feedCount })}
            </span>
            <span className="h-px w-10 bg-white/30" />
          </div>

          {mode === "pet" && (
            <div className="text-[9px] uppercase tracking-[0.3em] text-white/40">
              {petInfo.remaining}/{PET_LIMIT_PER_WINDOW} pets ·
              {petInfo.remaining > 0
                ? ` ${PET_LIMIT_PER_WINDOW - petInfo.remaining} given`
                : ` resets in ${formatDuration(petInfo.resetsInMs)}`}
            </div>
          )}
          {mode === "play" && state.activeToy && (
            <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-cyan-100/80">
              <span className="text-sm">
                {ITEMS_BY_ID[state.activeToy.id]?.emoji}
              </span>
              <span>
                {ITEMS_BY_ID[state.activeToy.id]?.name} · {state.activeToy.charges}/
                {TOY_PLAYS_PER_TOY} plays left
              </span>
            </div>
          )}
          {mode === "play" && !state.activeToy && (
            <Link
              href="/marketplace"
              className="text-[10px] uppercase tracking-[0.3em] text-rose-200/80 hover:text-rose-100"
            >
              No toys · buy in marketplace →
            </Link>
          )}
        </div>

        {mode === "feed" && (
          <div className="mt-4 flex items-center gap-3 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 backdrop-blur-md">
            <span className="text-[9px] uppercase tracking-[0.3em] text-white/40">
              Pantry
            </span>
            {foodEntries.length > 0 ? (
              foodEntries.map(({ item, count }) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={(e) => useFood(item.id, e.currentTarget)}
                  className="group relative text-2xl transition-transform hover:scale-125 active:scale-95"
                  aria-label={`Feed ${item.name}`}
                  title={item.name}
                >
                  {item.emoji}
                  <span className="absolute -bottom-1 -right-1 rounded-full bg-white/15 px-1.5 py-0.5 text-[8px] font-light text-white/80">
                    {count}
                  </span>
                </button>
              ))
            ) : (
              <Link
                href="/marketplace"
                className="px-2 text-[10px] uppercase tracking-[0.3em] text-rose-200/80 hover:text-rose-100"
              >
                No food · visit marketplace →
              </Link>
            )}
          </div>
        )}

        <div
          ref={stageRef}
          onClick={handleStageClick}
          className={`relative my-4 flex w-full flex-1 items-center justify-center ${
            mode === "pet" || mode === "play" ? "cursor-pointer" : ""
          }`}
        >
          {hearts.map((h) => (
            <span
              key={h.id}
              className="pointer-events-none absolute z-30 select-none text-2xl animate-heart-float"
              style={{ left: `calc(50% + ${h.x}px)`, top: h.y }}
            >
              ♥
            </span>
          ))}

          {mode === "play" && state.activeToy && (
            <div
              className="pointer-events-none absolute z-20 bottom-12"
              style={{
                left: `calc(50% + ${ballX}px)`,
                transform: "translateX(-50%)",
                transition: ballThrown ? "left 600ms cubic-bezier(0.4, 0, 0.2, 1)" : "none",
              }}
            >
              <div className={`text-3xl ${!ballThrown ? "animate-ball-bounce" : ""}`}>
                {ITEMS_BY_ID[state.activeToy.id]?.emoji ?? "🎾"}
              </div>
            </div>
          )}

          {flyingTreat && (
            <span
              className="pointer-events-none absolute z-30 select-none text-3xl animate-treat-fly"
              style={
                {
                  left: `calc(50% + ${flyingTreat.fromX}px)`,
                  top: flyingTreat.fromY,
                  ["--treat-end" as string]: `translate(${-flyingTreat.fromX}px, ${
                    160 - flyingTreat.fromY
                  }px)`,
                } as React.CSSProperties
              }
            >
              {flyingTreat.emoji}
            </span>
          )}

          <div
            className="relative opacity-0 animate-fade-up"
            style={{ animationDelay: "0.6s", transform: `translate3d(${posX}px, 0, 0)` }}
          >
            <div className="absolute inset-0 -z-10 rounded-full bg-amber-300/15 blur-2xl" />
            <div
              className={`absolute inset-0 -z-10 rounded-full blur-xl transition-colors duration-500 ${
                mode === "pet"
                  ? "bg-rose-300/25"
                  : mode === "play"
                  ? "bg-cyan-200/25"
                  : mode === "feed"
                  ? "bg-amber-200/25"
                  : "bg-cyan-200/10"
              }`}
            />

            <div
              style={{ transform: `scaleX(${facing})`, transition: "transform 250ms ease-in-out" }}
              className={`relative ${
                mode === "play" && ballThrown
                  ? ""
                  : mode === "talk"
                  ? "animate-pulse"
                  : mode === "pet" || mode === "feed" || mode === "idle"
                  ? walking
                    ? ""
                    : "animate-egg-idle"
                  : ""
              } ${munching ? "animate-munch" : ""}`}
            >
              {bubble && (
                <div
                  style={{ transform: `scaleX(${facing})` }}
                  className="absolute -top-2 left-1/2 z-20 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-2xl border border-white/20 bg-black/70 px-4 py-2 text-xs font-light text-white/90 backdrop-blur-md shadow-2xl"
                >
                  {bubble}
                  <span className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b border-r border-white/20 bg-black/70" />
                </div>
              )}

              <div className="relative h-32 w-32 sm:h-36 sm:w-36 md:h-40 md:w-40 lg:h-44 lg:w-44">
                {showWalkSprite ? (
                  WALK_CYCLE.map((src, i) => (
                    <img
                      key={src}
                      src={src}
                      alt={i === walkFrame ? displayName : ""}
                      aria-hidden={i !== walkFrame}
                      className={`absolute inset-0 h-full w-full object-contain drop-shadow-[0_0_30px_rgba(255,200,140,0.4)] ${
                        i === walkFrame ? "opacity-100" : "opacity-0"
                      }`}
                    />
                  ))
                ) : (
                  <img
                    src="/result.png"
                    alt={displayName}
                    className="absolute inset-0 h-full w-full object-contain drop-shadow-[0_0_30px_rgba(255,200,140,0.4)]"
                  />
                )}
              </div>

              <div className="mx-auto mt-2 h-2 w-24 rounded-full bg-black/60 blur-md" />
            </div>
          </div>
        </div>

        {hydrated && hasAnyConsumable && (
          <div className="mb-4 flex w-full max-w-4xl flex-col items-center gap-2">
            <div className="text-[9px] uppercase tracking-[0.4em] text-white/40">
              Inventory
            </div>
            <div className="flex max-w-full flex-wrap items-center justify-center gap-2 px-2">
              {boostEntries.map(({ item, count }) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={(e) => useBoost(item.id, e.currentTarget)}
                  className="group flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1.5 backdrop-blur-md transition-all hover:border-white/45 hover:bg-white/10"
                  title={`${item.description}${item.effect ? ` (+${item.effect.amount} ${item.effect.stat})` : ""}`}
                >
                  <span className="text-lg">{item.emoji}</span>
                  <span className="text-[9px] uppercase tracking-[0.25em] text-white/70">
                    {item.name}
                  </span>
                  <span className="rounded-full bg-white/15 px-1.5 py-0.5 text-[9px] text-white/80">
                    ×{count}
                  </span>
                </button>
              ))}
              {toyEntries.map(({ item, count }) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => startPlayWithToy(item.id)}
                  className="group flex items-center gap-2 rounded-full border border-cyan-200/20 bg-cyan-200/[0.04] px-3 py-1.5 backdrop-blur-md transition-all hover:border-cyan-200/55 hover:bg-cyan-200/10"
                  title={`${item.description} · click to play`}
                >
                  <span className="text-lg">{item.emoji}</span>
                  <span className="text-[9px] uppercase tracking-[0.25em] text-cyan-100/80">
                    {item.name}
                  </span>
                  <span className="rounded-full bg-cyan-200/15 px-1.5 py-0.5 text-[9px] text-cyan-100/90">
                    ×{count}
                  </span>
                </button>
              ))}
              {accessoryEntries.map(({ item, count }) => {
                const equipped = state.equippedAccessory === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => game.equipAccessory(item.id)}
                    className={`group flex items-center gap-2 rounded-full border px-3 py-1.5 backdrop-blur-md transition-all ${
                      equipped
                        ? "border-violet-200/70 bg-violet-200/15 shadow-[0_0_20px_rgba(200,180,255,0.3)]"
                        : "border-violet-200/20 bg-violet-200/[0.04] hover:border-violet-200/50 hover:bg-violet-200/10"
                    }`}
                    title={item.description}
                  >
                    <span className="text-lg">{item.emoji}</span>
                    <span className="text-[9px] uppercase tracking-[0.25em] text-violet-100/85">
                      {item.name}
                    </span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[9px] ${
                        equipped
                          ? "bg-violet-200/30 text-white"
                          : "bg-violet-200/15 text-violet-100/85"
                      }`}
                    >
                      {equipped ? "Equipped" : `×${count}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div
          className="mb-8 flex w-full max-w-2xl flex-col items-center gap-5 opacity-0 animate-fade-up"
          style={{ animationDelay: "0.9s" }}
        >
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {actions.map((a) => {
              const active = mode === a.id;
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setActiveMode(a.id)}
                  className={`group flex items-center gap-3 rounded-full border px-6 py-2.5 text-xs uppercase tracking-[0.3em] backdrop-blur-md transition-all ${
                    active
                      ? "border-white bg-white text-black"
                      : "border-white/20 bg-white/[0.04] text-white/85 hover:border-white/55 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {a.label}
                  {active && a.id !== "talk" && (
                    <span className="text-[9px] tracking-[0.25em]">· stop</span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex w-full items-center gap-6 text-[10px] uppercase tracking-[0.3em] text-white/40">
            <Stat label="Mood" value={state.stats.mood} tint="from-amber-300/80 to-rose-300/60" />
            <Stat label="Energy" value={state.stats.energy} tint="from-cyan-300/80 to-sky-300/60" />
            <Stat label="Bond" value={state.stats.bond} tint="from-emerald-300/80 to-teal-300/60" />
          </div>
        </div>
      </div>
    </section>
  );
}

function AuthBadge({
  authStatus,
  email,
  onSignOut,
}: {
  authStatus: "loading" | "guest" | "anonymous" | "authenticated";
  email: string | null;
  onSignOut: () => void;
}) {
  if (authStatus === "loading") {
    return (
      <span className="text-[9px] uppercase tracking-[0.35em] text-white/30">
        ...
      </span>
    );
  }

  if (authStatus === "authenticated") {
    return (
      <div className="flex items-center gap-3 rounded-full border border-emerald-200/30 bg-emerald-300/[0.04] px-3 py-1.5 backdrop-blur-md">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-300/80" />
        <span className="hidden text-[10px] font-light text-emerald-100/85 sm:inline">
          {email ?? "signed in"}
        </span>
        <button
          type="button"
          onClick={onSignOut}
          className="text-[9px] uppercase tracking-[0.3em] text-white/55 transition-colors hover:text-white"
        >
          Sign out
        </button>
      </div>
    );
  }

  // guest or anonymous
  return (
    <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-3 py-1.5 backdrop-blur-md">
      <span className="text-[9px] uppercase tracking-[0.3em] text-white/40">
        Guest
      </span>
      <Link
        href="/signup"
        className="text-[9px] uppercase tracking-[0.3em] text-white/70 transition-colors hover:text-white"
      >
        Sign in
      </Link>
    </div>
  );
}

function StatusPill({
  icon,
  label,
  value,
  sub,
  tint,
}: {
  icon: string;
  label: string;
  value: number;
  sub?: string;
  tint: "amber" | "cyan";
}) {
  const tintBg =
    tint === "amber"
      ? "from-amber-200/15 to-amber-300/5 border-amber-200/30"
      : "from-cyan-200/15 to-violet-300/5 border-cyan-200/30";
  const tintText = tint === "amber" ? "text-amber-100" : "text-cyan-100";
  return (
    <div
      className={`flex items-center gap-2 rounded-full border bg-gradient-to-r px-3 py-1.5 backdrop-blur-md md:px-4 ${tintBg}`}
    >
      <span className={`text-xs ${tintText}`}>{icon}</span>
      <div className="flex items-baseline gap-1.5">
        <span className="hidden text-[9px] uppercase tracking-[0.35em] text-white/45 sm:inline">
          {label}
        </span>
        <span className={`font-display text-base ${tintText}`}>{value}</span>
        {sub && (
          <span className="text-[9px] tracking-[0.15em] text-white/40">{sub}</span>
        )}
      </div>
    </div>
  );
}

function modeLabel(
  mode: Mode,
  counts: { petCount: number; fetchCount: number; feedCount: number }
) {
  switch (mode) {
    case "pet":
      return `Petting · ${counts.petCount}`;
    case "play":
      return `Playing fetch · ${counts.fetchCount}`;
    case "feed":
      return `Feeding · ${counts.feedCount}`;
    case "talk":
      return "Listening";
    default:
      return "A bond grows";
  }
}

function Stat({
  label,
  value,
  tint,
}: {
  label: string;
  value: number;
  tint: string;
}) {
  return (
    <div className="flex flex-1 flex-col gap-2">
      <div className="flex items-center justify-between">
        <span>{label}</span>
        <span className="text-white/60">{Math.round(value)}</span>
      </div>
      <div className="h-px w-full bg-white/10">
        <div
          className={`h-px bg-gradient-to-r ${tint} transition-all duration-500`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}
