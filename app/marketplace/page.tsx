"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  DAILY_PURCHASE_LIMIT,
  TOY_PLAYS_PER_TOY,
  useGameState,
} from "@/lib/gameState";
import {
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  ITEMS,
  type Item,
  type ItemCategory,
} from "@/lib/items";

type Filter = ItemCategory | "all";

export default function MarketplacePage() {
  const game = useGameState();
  const { state, hydrated, insufficientFlag, soldOutFlag } = game;

  const [filter, setFilter] = useState<Filter>("all");
  const [purchaseToast, setPurchaseToast] = useState<string | null>(null);
  const [errorToast, setErrorToast] = useState<string | null>(null);
  const [shake, setShake] = useState(false);

  useEffect(() => {
    if (insufficientFlag === 0) return;
    setShake(true);
    setErrorToast("Not enough gold");
    const t1 = setTimeout(() => setShake(false), 500);
    const t2 = setTimeout(() => setErrorToast(null), 1800);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [insufficientFlag]);

  useEffect(() => {
    if (soldOutFlag === 0) return;
    setErrorToast("Sold out today · returns at midnight");
    const t = setTimeout(() => setErrorToast(null), 2200);
    return () => clearTimeout(t);
  }, [soldOutFlag]);

  const filtered = useMemo(
    () => (filter === "all" ? ITEMS : ITEMS.filter((i) => i.category === filter)),
    [filter]
  );

  function buy(item: Item) {
    const result = game.attemptBuy(item.id);
    if (result.ok) {
      setPurchaseToast(`${item.emoji} ${item.name} acquired`);
      setTimeout(() => setPurchaseToast(null), 1800);
    }
  }

  const displayName = hydrated ? state.name : "Companion";

  return (
    <section className="relative min-h-screen w-full overflow-hidden bg-black">
      <img
        src="/background.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover z-0 opacity-15"
      />
      <div className="absolute inset-0 z-10 bg-gradient-to-b from-black/85 via-black/70 to-black" />

      {purchaseToast && (
        <div className="pointer-events-none fixed left-1/2 top-24 z-50 -translate-x-1/2 animate-fade-up">
          <div className="rounded-full border border-emerald-200/40 bg-gradient-to-r from-emerald-300/15 via-emerald-200/25 to-emerald-300/15 px-7 py-2.5 text-sm font-light text-white backdrop-blur-md shadow-[0_0_50px_rgba(120,255,180,0.3)]">
            {purchaseToast}
          </div>
        </div>
      )}

      {errorToast && (
        <div className="pointer-events-none fixed left-1/2 top-24 z-50 -translate-x-1/2 animate-fade-up">
          <div className="rounded-full border border-rose-200/40 bg-gradient-to-r from-rose-300/15 via-rose-200/25 to-rose-300/15 px-7 py-2.5 text-sm font-light text-white backdrop-blur-md shadow-[0_0_50px_rgba(255,120,140,0.3)]">
            {errorToast}
          </div>
        </div>
      )}

      <nav className="relative z-30 flex items-center justify-between gap-4 px-6 py-5 md:px-12 md:py-6">
        <Link
          href="/main"
          className="font-display text-2xl tracking-[0.25em] uppercase text-white/95 transition-opacity hover:opacity-70"
        >
          Pet<span className="text-white/50">·</span>Sim
        </Link>
        <div className="flex items-center gap-3 md:gap-5">
          <div
            className={`flex items-center gap-2 rounded-full border px-4 py-1.5 backdrop-blur-md transition-all ${
              shake
                ? "border-rose-300/60 bg-rose-300/10 animate-shake"
                : "border-amber-200/30 bg-gradient-to-r from-amber-200/15 to-amber-300/5"
            }`}
          >
            <span className="text-xs text-amber-100">◆</span>
            <span className="text-[9px] uppercase tracking-[0.35em] text-white/45">
              Gold
            </span>
            <span className="font-display text-base text-amber-100">{state.gold}</span>
            <span className="text-[9px] tracking-[0.15em] text-white/40">
              +{state.level}/2s
            </span>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-cyan-200/30 bg-gradient-to-r from-cyan-200/15 to-violet-300/5 px-4 py-1.5 backdrop-blur-md">
            <span className="text-xs text-cyan-100">✦</span>
            <span className="text-[9px] uppercase tracking-[0.35em] text-white/45">
              Level
            </span>
            <span className="font-display text-base text-cyan-100">{state.level}</span>
          </div>
          <Link
            href="/main"
            className="group flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-4 py-2 text-[10px] uppercase tracking-[0.3em] text-white/85 backdrop-blur-md transition-all hover:border-white/55 hover:bg-white/10 hover:text-white"
          >
            <span className="inline-block transition-transform group-hover:-translate-x-0.5">
              ←
            </span>
            <span className="hidden sm:inline">Return to {displayName}</span>
            <span className="sm:hidden">Back</span>
          </Link>
        </div>
      </nav>

      <div className="relative z-20 mx-auto flex w-full max-w-6xl flex-col items-center px-6 pb-16">
        <div
          className="mt-2 flex items-center gap-3 opacity-0 animate-fade-in"
          style={{ animationDelay: "0.15s" }}
        >
          <span className="h-px w-10 bg-white/30" />
          <span className="text-[10px] uppercase tracking-[0.45em] text-white/55">
            Marketplace
          </span>
          <span className="h-px w-10 bg-white/30" />
        </div>

        <h1
          className="mt-3 text-center font-display text-balance text-4xl font-light leading-[1.05] tracking-tight text-white opacity-0 animate-fade-up md:text-5xl"
          style={{ animationDelay: "0.3s" }}
        >
          Wares for the <em className="not-italic text-shimmer animate-shimmer">beloved</em>.
        </h1>
        <p
          className="mt-4 max-w-md text-center text-sm font-light leading-relaxed text-white/55 opacity-0 animate-fade-up"
          style={{ animationDelay: "0.5s" }}
        >
          Foods restore Energy. Boosts lift the spirit. Toys spark joy. Some
          treasures are reserved for those who have earned them.
        </p>
        <p
          className="mt-2 text-center text-[10px] uppercase tracking-[0.35em] text-amber-100/60 opacity-0 animate-fade-up"
          style={{ animationDelay: "0.65s" }}
        >
          Foods & toys limited to {DAILY_PURCHASE_LIMIT}× per day · resets at midnight
        </p>
        <p
          className="mt-1 text-center text-[10px] uppercase tracking-[0.3em] text-cyan-100/50 opacity-0 animate-fade-up"
          style={{ animationDelay: "0.7s" }}
        >
          Each toy lasts {TOY_PLAYS_PER_TOY} plays before it&rsquo;s lost
        </p>

        <div
          className="mt-8 flex flex-wrap items-center justify-center gap-2 opacity-0 animate-fade-up"
          style={{ animationDelay: "0.75s" }}
        >
          {CATEGORY_ORDER.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`rounded-full border px-5 py-2 text-[10px] uppercase tracking-[0.3em] backdrop-blur-md transition-all ${
                filter === cat
                  ? "border-white bg-white text-black"
                  : "border-white/20 bg-white/[0.04] text-white/70 hover:border-white/55 hover:bg-white/10 hover:text-white"
              }`}
            >
              {CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>

        <div className="mt-10 grid w-full grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {filtered.map((item, i) => {
            const remaining = game.purchasesRemaining(item.id);
            return (
              <ItemCard
                key={item.id}
                item={item}
                owned={state.inventory[item.id] || 0}
                gold={state.gold}
                level={state.level}
                remaining={remaining}
                onBuy={() => buy(item)}
                animationDelay={0.85 + i * 0.04}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ItemCard({
  item,
  owned,
  gold,
  level,
  remaining,
  onBuy,
  animationDelay,
}: {
  item: Item;
  owned: number;
  gold: number;
  level: number;
  remaining: number;
  onBuy: () => void;
  animationDelay: number;
}) {
  const locked = (item.levelRequired || 0) > level;
  const tooPoor = gold < item.price;
  const isCapped = item.category === "food" || item.category === "toy";
  const soldOut = isCapped && remaining <= 0;
  const disabled = locked || tooPoor || soldOut;

  let buyLabel = "Buy";
  if (locked) buyLabel = "Locked";
  else if (soldOut) buyLabel = "Sold out";
  else if (tooPoor) buyLabel = "Too few";

  return (
    <div
      className={`group relative flex flex-col items-center gap-3 overflow-hidden rounded-2xl border p-5 backdrop-blur-md opacity-0 animate-fade-up transition-all ${
        soldOut
          ? "border-rose-200/15 bg-gradient-to-b from-rose-500/[0.04] to-white/[0.01]"
          : "border-white/10 bg-gradient-to-b from-white/[0.05] to-white/[0.01]"
      }`}
      style={{ animationDelay: `${animationDelay}s` }}
    >
      {owned > 0 && (
        <span className="absolute right-3 top-3 rounded-full bg-emerald-300/20 px-2 py-0.5 text-[9px] uppercase tracking-[0.2em] text-emerald-100/90">
          ×{owned}
        </span>
      )}
      {locked && (
        <span className="absolute left-3 top-3 rounded-full border border-rose-200/30 bg-rose-300/10 px-2 py-0.5 text-[9px] uppercase tracking-[0.2em] text-rose-100/90">
          Lv {item.levelRequired}
        </span>
      )}
      {isCapped && !locked && (
        <span
          className={`absolute left-3 top-3 rounded-full border px-2 py-0.5 text-[9px] uppercase tracking-[0.2em] ${
            soldOut
              ? "border-rose-200/40 bg-rose-300/10 text-rose-100/90"
              : remaining <= 1
              ? "border-amber-200/30 bg-amber-200/10 text-amber-100/90"
              : "border-white/15 bg-white/[0.04] text-white/60"
          }`}
        >
          {remaining}/{DAILY_PURCHASE_LIMIT}
        </span>
      )}

      <div
        className={`relative flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-b from-white/10 to-transparent text-5xl transition-transform group-hover:scale-105 ${
          locked || soldOut ? "grayscale opacity-50" : ""
        }`}
      >
        <span className="absolute inset-0 -z-10 rounded-full bg-amber-200/10 blur-xl" />
        {item.emoji}
      </div>

      <div className="flex flex-col items-center gap-1 text-center">
        <span className="font-display text-base text-white/95">{item.name}</span>
        <span className="text-[10px] font-light italic leading-snug text-white/50">
          {item.description}
        </span>
        {item.effect && (
          <span className="mt-1 text-[9px] uppercase tracking-[0.25em] text-white/55">
            +{item.effect.amount} {item.effect.stat}
          </span>
        )}
      </div>

      <button
        type="button"
        onClick={onBuy}
        disabled={disabled}
        className={`mt-1 flex w-full items-center justify-center gap-2 rounded-full border px-4 py-2 text-[10px] uppercase tracking-[0.3em] transition-all ${
          disabled
            ? "cursor-not-allowed border-white/10 bg-white/[0.02] text-white/30"
            : "border-amber-200/40 bg-gradient-to-r from-amber-200/15 to-amber-300/10 text-amber-100 hover:border-amber-200/70 hover:bg-amber-200/20"
        }`}
      >
        <span className="text-xs">◆</span>
        <span>{item.price}</span>
        <span className="ml-1 hidden sm:inline">{buyLabel}</span>
      </button>
    </div>
  );
}

