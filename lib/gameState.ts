"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { ITEMS_BY_ID, type AccessoryBoost } from "./items";
import { getSupabase } from "./supabaseClient";

const STORAGE_KEY = "petsim:state:v4";
const TABLE = "game_states";
const UPSERT_DEBOUNCE_MS = 1200;

export const INCOME_TICK_MS = 2000;
export const MAX_OFFLINE_TICKS = 1800;
export const DAILY_PURCHASE_LIMIT = 5;
export const FOOD_DAILY_LIMIT = DAILY_PURCHASE_LIMIT;
export const PET_LIMIT_PER_WINDOW = 50;
export const PET_WINDOW_MS = 2 * 60 * 60 * 1000;
export const TOY_PLAYS_PER_TOY = 5;
export const MOOD_DECAY_MS = 30_000;
export const MOOD_DECAY_AMOUNT = 1;

export type StatKey = "mood" | "energy" | "bond";

export interface GameState {
  name: string;
  gold: number;
  xp: number;
  level: number;
  inventory: Record<string, number>;
  stats: Record<StatKey, number>;
  lastIncomeAt: number;
  purchasesToday: Record<string, number>;
  purchasesDay: string;
  petsInWindow: number;
  petWindowStartedAt: number;
  activeToy: { id: string; charges: number } | null;
  equippedAccessory: string | null;
}

export type BuyResult =
  | { ok: true }
  | { ok: false; reason: "missing" | "locked" | "soldOut" | "tooPoor" };

export type AuthProvider = "google" | "github" | "apple";

export function todayKey(now: Date = new Date()) {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

const DEFAULT_STATE: GameState = {
  name: "Companion",
  gold: 60,
  xp: 0,
  level: 1,
  inventory: { berry: 4, fish: 2, sushi: 1, ball: 1 },
  stats: { mood: 60, energy: 60, bond: 30 },
  lastIncomeAt: 0,
  purchasesToday: {},
  purchasesDay: todayKey(),
  petsInWindow: 0,
  petWindowStartedAt: 0,
  activeToy: null,
  equippedAccessory: null,
};

export function xpToNextLevel(level: number) {
  return Math.round(80 + (level - 1) * 60);
}

export function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

export function isCappedDailyCategory(category: string) {
  return category === "food" || category === "toy";
}

function mergeState(parsed: Partial<GameState> | null | undefined): GameState {
  const safe = parsed ?? {};
  return {
    ...DEFAULT_STATE,
    ...safe,
    stats: { ...DEFAULT_STATE.stats, ...(safe.stats || {}) },
    inventory: safe.inventory ?? DEFAULT_STATE.inventory,
    purchasesToday: safe.purchasesToday || {},
    purchasesDay: safe.purchasesDay || todayKey(),
    activeToy: safe.activeToy ?? null,
    equippedAccessory: safe.equippedAccessory ?? null,
  };
}

interface CachedState {
  state: GameState;
  userId: string | null;
  writtenAt: number;
}

function readCache(): CachedState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    // New wrapped format
    if (parsed && parsed.state && typeof parsed.writtenAt === "number") {
      return {
        state: parsed.state,
        userId: parsed.userId ?? null,
        writtenAt: parsed.writtenAt,
      };
    }
    // Legacy: localStorage held the bare GameState (pre-multi-user)
    if (parsed && (parsed.name !== undefined || parsed.gold !== undefined)) {
      return { state: parsed as GameState, userId: null, writtenAt: 0 };
    }
    return null;
  } catch {
    return null;
  }
}

function writeCache(state: GameState, userId: string | null) {
  try {
    const cache: CachedState = { state, userId, writtenAt: Date.now() };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
  } catch {}
}

export function useGameState() {
  const [state, setState] = useState<GameState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [levelUpFlag, setLevelUpFlag] = useState(0);
  const [insufficientFlag, setInsufficientFlag] = useState(0);
  const [soldOutFlag, setSoldOutFlag] = useState(0);
  const [petLimitFlag, setPetLimitFlag] = useState(0);
  const [toyBrokeFlag, setToyBrokeFlag] = useState(0);
  const [authStatus, setAuthStatus] = useState<
    "loading" | "guest" | "anonymous" | "authenticated"
  >("loading");

  const supabase = useMemo(() => getSupabase(), []);
  const syncTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastWrittenJson = useRef<string>("");
  const signingOutRef = useRef(false);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      const cache = readCache();

      // No Supabase: localStorage-only path (guest)
      if (!supabase) {
        if (cache?.state && !cancelled) setState(mergeState(cache.state));
        if (!cancelled) {
          setAuthStatus("guest");
          setHydrated(true);
        }
        return;
      }

      let session: Session | null = null;
      try {
        const { data } = await supabase.auth.getSession();
        session = data.session;
      } catch {}

      // Try anonymous sign-in if no session — silently falls back if disabled
      if (!session) {
        try {
          const { data, error } = await supabase.auth.signInAnonymously();
          if (!error) session = data.session;
        } catch {}
      }

      if (cancelled) return;

      const currentUser = session?.user ?? null;
      setUser(currentUser);

      if (!currentUser) {
        // Auth unavailable — operate as guest from localStorage
        if (cache?.state) setState(mergeState(cache.state));
        setAuthStatus("guest");
        setHydrated(true);
        return;
      }

      // Cache wins when it belongs to the current user — it's the freshest
      // record (debounced upserts can lag behind by ~1s). Otherwise fetch DB.
      const cacheBelongsToUser =
        cache !== null && cache.userId === currentUser.id;

      if (cacheBelongsToUser && cache.state) {
        setState(mergeState(cache.state));
      } else {
        // Different user (or no cache, or stale post-signout cache) — never
        // inherit. Source of truth is the DB row for this user_id, or defaults.
        try {
          const { data: row, error } = await supabase
            .from(TABLE)
            .select("state")
            .eq("user_id", currentUser.id)
            .maybeSingle();
          if (!cancelled) {
            if (!error && row?.state) {
              setState(mergeState(row.state as Partial<GameState>));
            } else {
              setState(DEFAULT_STATE);
            }
          }
        } catch {
          if (!cancelled) setState(DEFAULT_STATE);
        }
      }

      if (!cancelled) {
        setAuthStatus(currentUser.is_anonymous ? "anonymous" : "authenticated");
        setHydrated(true);
      }
    }

    init();

    const sub = supabase?.auth.onAuthStateChange((event, session) => {
      const u = session?.user ?? null;
      setUser(u);
      if (u) {
        setAuthStatus(u.is_anonymous ? "anonymous" : "authenticated");
      } else {
        setAuthStatus("guest");
      }
    });

    return () => {
      cancelled = true;
      sub?.data?.subscription?.unsubscribe();
    };
  }, [supabase]);

  // Persist state — localStorage always, Supabase if signed in (debounced)
  useEffect(() => {
    if (!hydrated) return;
    if (signingOutRef.current) return; // freeze writes during signout
    writeCache(state, user?.id ?? null);

    if (!supabase || !user) return;

    const json = JSON.stringify(state);
    if (json === lastWrittenJson.current) return;

    if (syncTimer.current) clearTimeout(syncTimer.current);
    syncTimer.current = setTimeout(async () => {
      lastWrittenJson.current = json;
      try {
        await supabase
          .from(TABLE)
          .upsert(
            {
              user_id: user.id,
              state,
              updated_at: new Date().toISOString(),
            },
            { onConflict: "user_id" }
          );
      } catch {}
    }, UPSERT_DEBOUNCE_MS);

    return () => {
      if (syncTimer.current) clearTimeout(syncTimer.current);
    };
  }, [state, hydrated, supabase, user]);

  // Catch-up: award income for time elapsed since last tick
  useEffect(() => {
    if (!hydrated) return;
    setState((s) => {
      const now = Date.now();
      if (s.lastIncomeAt === 0) return { ...s, lastIncomeAt: now };
      const elapsed = now - s.lastIncomeAt;
      const ticks = Math.min(
        Math.max(0, Math.floor(elapsed / INCOME_TICK_MS)),
        MAX_OFFLINE_TICKS
      );
      if (ticks <= 0) return s;
      const accBoost =
        s.equippedAccessory ? ITEMS_BY_ID[s.equippedAccessory]?.accessoryBoost : null;
      const goldPerTick = s.level + (accBoost?.passiveGoldBonus ?? 0);
      return {
        ...s,
        gold: s.gold + ticks * goldPerTick,
        lastIncomeAt: s.lastIncomeAt + ticks * INCOME_TICK_MS,
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  // Live passive income tick
  useEffect(() => {
    if (!hydrated) return;
    const id = setInterval(() => {
      setState((s) => {
        const accBoost =
          s.equippedAccessory ? ITEMS_BY_ID[s.equippedAccessory]?.accessoryBoost : null;
        const goldPerTick = s.level + (accBoost?.passiveGoldBonus ?? 0);
        return {
          ...s,
          gold: s.gold + goldPerTick,
          lastIncomeAt: Date.now(),
        };
      });
    }, INCOME_TICK_MS);
    return () => clearInterval(id);
  }, [hydrated]);

  const setName = useCallback((name: string) => {
    setState((s) => (s.name === name ? s : { ...s, name }));
  }, []);

  const addGold = useCallback((delta: number) => {
    setState((s) => ({ ...s, gold: Math.max(0, s.gold + delta) }));
  }, []);

  const spendGold = useCallback(
    (amount: number): boolean => {
      if (state.gold < amount) {
        setInsufficientFlag((n) => n + 1);
        return false;
      }
      setState((s) => {
        if (s.gold < amount) return s;
        return { ...s, gold: s.gold - amount };
      });
      return true;
    },
    [state.gold]
  );

  const addXp = useCallback((delta: number) => {
    setState((s) => {
      let xp = s.xp + delta;
      let level = s.level;
      let bonusGold = 0;
      while (xp >= xpToNextLevel(level)) {
        xp -= xpToNextLevel(level);
        level += 1;
        bonusGold += 25;
      }
      if (level !== s.level) {
        setLevelUpFlag((n) => n + 1);
        return { ...s, xp, level, gold: s.gold + bonusGold };
      }
      return { ...s, xp };
    });
  }, []);

  const adjustStat = useCallback((key: StatKey, delta: number) => {
    setState((s) => ({
      ...s,
      stats: { ...s.stats, [key]: clamp(s.stats[key] + delta, 0, 100) },
    }));
  }, []);

  const addItem = useCallback((id: string, count = 1) => {
    setState((s) => ({
      ...s,
      inventory: { ...s.inventory, [id]: (s.inventory[id] || 0) + count },
    }));
  }, []);

  const consumeItem = useCallback(
    (id: string): boolean => {
      const current = state.inventory[id] || 0;
      if (current <= 0) return false;
      setState((s) => {
        const cur = s.inventory[id] || 0;
        if (cur <= 0) return s;
        const next = { ...s.inventory };
        if (cur === 1) delete next[id];
        else next[id] = cur - 1;
        return { ...s, inventory: next };
      });
      return true;
    },
    [state.inventory]
  );

  const attemptBuy = useCallback(
    (itemId: string): BuyResult => {
      const item = ITEMS_BY_ID[itemId];
      if (!item) return { ok: false, reason: "missing" };
      if ((item.levelRequired || 0) > state.level) {
        return { ok: false, reason: "locked" };
      }

      const today = todayKey();
      const dayMatches = state.purchasesDay === today;
      const purchasesNow = dayMatches ? state.purchasesToday : {};

      if (isCappedDailyCategory(item.category)) {
        const count = purchasesNow[itemId] || 0;
        if (count >= DAILY_PURCHASE_LIMIT) {
          setSoldOutFlag((n) => n + 1);
          return { ok: false, reason: "soldOut" };
        }
      }

      if (state.gold < item.price) {
        setInsufficientFlag((n) => n + 1);
        return { ok: false, reason: "tooPoor" };
      }

      setState((s) => {
        const dayMatches2 = s.purchasesDay === today;
        const purchases2 = dayMatches2 ? s.purchasesToday : {};
        if (
          isCappedDailyCategory(item.category) &&
          (purchases2[itemId] || 0) >= DAILY_PURCHASE_LIMIT
        ) {
          return s;
        }
        if (s.gold < item.price) return s;
        return {
          ...s,
          gold: s.gold - item.price,
          inventory: { ...s.inventory, [itemId]: (s.inventory[itemId] || 0) + 1 },
          purchasesToday: { ...purchases2, [itemId]: (purchases2[itemId] || 0) + 1 },
          purchasesDay: today,
        };
      });

      return { ok: true };
    },
    [state.gold, state.level, state.purchasesDay, state.purchasesToday]
  );

  const purchasesRemaining = useCallback(
    (itemId: string): number => {
      const item = ITEMS_BY_ID[itemId];
      if (!item) return Infinity;
      if (!isCappedDailyCategory(item.category)) return Infinity;
      const today = todayKey();
      if (state.purchasesDay !== today) return DAILY_PURCHASE_LIMIT;
      const used = state.purchasesToday[itemId] || 0;
      return Math.max(0, DAILY_PURCHASE_LIMIT - used);
    },
    [state.purchasesDay, state.purchasesToday]
  );

  const petInfo = useMemo(() => {
    const now = Date.now();
    const inWindow =
      state.petWindowStartedAt > 0 &&
      now - state.petWindowStartedAt < PET_WINDOW_MS;
    if (!inWindow) {
      return { remaining: PET_LIMIT_PER_WINDOW, resetsInMs: 0 };
    }
    return {
      remaining: Math.max(0, PET_LIMIT_PER_WINDOW - state.petsInWindow),
      resetsInMs: state.petWindowStartedAt + PET_WINDOW_MS - now,
    };
  }, [state.petWindowStartedAt, state.petsInWindow]);

  const attemptPet = useCallback((): { ok: boolean; remaining: number } => {
    const now = Date.now();
    const inWindow =
      state.petWindowStartedAt > 0 &&
      now - state.petWindowStartedAt < PET_WINDOW_MS;
    const currentCount = inWindow ? state.petsInWindow : 0;
    if (currentCount >= PET_LIMIT_PER_WINDOW) {
      setPetLimitFlag((n) => n + 1);
      return { ok: false, remaining: 0 };
    }
    setState((s) => {
      const stillInWindow =
        s.petWindowStartedAt > 0 &&
        Date.now() - s.petWindowStartedAt < PET_WINDOW_MS;
      const c = stillInWindow ? s.petsInWindow : 0;
      if (c >= PET_LIMIT_PER_WINDOW) return s;
      return {
        ...s,
        petsInWindow: c + 1,
        petWindowStartedAt: stillInWindow ? s.petWindowStartedAt : Date.now(),
      };
    });
    return { ok: true, remaining: PET_LIMIT_PER_WINDOW - currentCount - 1 };
  }, [state.petsInWindow, state.petWindowStartedAt]);

  const activateToy = useCallback(
    (preferredId?: string): { ok: boolean; toyId?: string } => {
      if (state.activeToy && state.activeToy.charges > 0) {
        return { ok: true, toyId: state.activeToy.id };
      }
      let toyId: string | undefined = preferredId;
      if (!toyId || (state.inventory[toyId] || 0) <= 0) {
        toyId = Object.keys(state.inventory).find((k) => {
          const it = ITEMS_BY_ID[k];
          return it?.category === "toy" && (state.inventory[k] || 0) > 0;
        });
      }
      if (!toyId) return { ok: false };
      const toyToActivate = toyId;
      setState((s) => {
        if (s.activeToy && s.activeToy.charges > 0) return s;
        const count = s.inventory[toyToActivate] || 0;
        if (count <= 0) return s;
        const inv = { ...s.inventory };
        if (count === 1) delete inv[toyToActivate];
        else inv[toyToActivate] = count - 1;
        return {
          ...s,
          inventory: inv,
          activeToy: { id: toyToActivate, charges: TOY_PLAYS_PER_TOY },
        };
      });
      return { ok: true, toyId: toyToActivate };
    },
    [state.activeToy, state.inventory]
  );

  const consumePlayCharge = useCallback((): {
    ok: boolean;
    toyBroke: boolean;
    remaining: number;
  } => {
    if (!state.activeToy || state.activeToy.charges <= 0) {
      return { ok: false, toyBroke: false, remaining: 0 };
    }
    const willBreak = state.activeToy.charges <= 1;
    setState((s) => {
      if (!s.activeToy || s.activeToy.charges <= 0) return s;
      const newCharges = s.activeToy.charges - 1;
      return {
        ...s,
        activeToy: newCharges <= 0 ? null : { ...s.activeToy, charges: newCharges },
      };
    });
    if (willBreak) setToyBrokeFlag((n) => n + 1);
    return {
      ok: true,
      toyBroke: willBreak,
      remaining: state.activeToy.charges - 1,
    };
  }, [state.activeToy]);

  const equipAccessory = useCallback((id: string | null) => {
    setState((s) => ({
      ...s,
      equippedAccessory: id !== null && id === s.equippedAccessory ? null : id,
    }));
  }, []);

  const accessoryBoost: AccessoryBoost = useMemo(() => {
    if (!state.equippedAccessory) {
      return { xpMultiplier: 1, passiveGoldBonus: 0 };
    }
    const item = ITEMS_BY_ID[state.equippedAccessory];
    return item?.accessoryBoost ?? { xpMultiplier: 1, passiveGoldBonus: 0 };
  }, [state.equippedAccessory]);

  const signInWithOAuth = useCallback(
    async (provider: AuthProvider) => {
      if (!supabase) return { ok: false as const, error: "supabase-not-configured" };
      const redirectTo =
        typeof window !== "undefined" ? `${window.location.origin}/main` : undefined;
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo },
      });
      if (error) return { ok: false as const, error: error.message };
      return { ok: true as const };
    },
    [supabase]
  );

  const signInAsGuest = useCallback(async () => {
    if (!supabase) return { ok: true as const, mode: "local-only" as const };
    const { data: { session } } = await supabase.auth.getSession();
    if (session) return { ok: true as const, mode: "existing" as const };
    const { error } = await supabase.auth.signInAnonymously();
    if (error) return { ok: false as const, error: error.message };
    return { ok: true as const, mode: "anonymous" as const };
  }, [supabase]);

  const signOut = useCallback(async () => {
    // Lock down writes so nothing leaks back into the cache before navigation
    signingOutRef.current = true;
    if (syncTimer.current) {
      clearTimeout(syncTimer.current);
      syncTimer.current = null;
    }
    lastWrittenJson.current = "";
    // Clear local cache + every Supabase auth-related localStorage key
    try {
      localStorage.removeItem(STORAGE_KEY);
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && (k.startsWith("sb-") || k.startsWith("supabase."))) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));
    } catch {}
    if (!supabase) return;
    try {
      await supabase.auth.signOut({ scope: "global" });
    } catch {}
  }, [supabase]);

  return {
    state,
    hydrated,
    user,
    authStatus,
    levelUpFlag,
    insufficientFlag,
    soldOutFlag,
    petLimitFlag,
    toyBrokeFlag,
    petInfo,
    accessoryBoost,
    setName,
    addGold,
    spendGold,
    addXp,
    adjustStat,
    addItem,
    consumeItem,
    attemptBuy,
    attemptPet,
    activateToy,
    consumePlayCharge,
    equipAccessory,
    purchasesRemaining,
    signInWithOAuth,
    signInAsGuest,
    signOut,
  };
}
