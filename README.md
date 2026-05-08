# Pet·Sim

A cinematic pet-simulator built with Next.js. Hatch a companion, name them,
and tend a small life — petting, playing fetch, feeding, and earning gold to
spend in the marketplace. Stats decay, toys break, food runs out, and the
realm slowly tells its own story across `World`, `Story`, and `Journal`.

**Live site:** [pet-sim-rust.vercel.app](https://pet-sim-rust.vercel.app)

## Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS 3** for the cinematic dark theme
- **Supabase** for auth (Google / GitHub / anonymous) and persistent state (`game_states` table)
- **Vercel** for hosting (auto-deploys on push to `main`)
- `localStorage` cache as a fast read-through layer; Supabase is the durable backup

## Features

### The page experience
- Cinematic dark hero with a Cloudinary background video and animated nav
- Sign-up flow with **Google / GitHub / "Continue as guest"** — all functional via Supabase auth
- Hatching ceremony — 4-frame sprite hatch → screen-flash explosion → companion reveal → naming
- Returning users skip the hatching ceremony and go straight to play; only fresh accounts hatch

### Live game loop on `/main`
- Companion walks back and forth across the screen after 10 s of inactivity
- **Pet** mode — click to spawn hearts (capped at 50 / 2 hours, mood-aware)
- **Play** mode — throw a ball, companion runs to fetch (each toy lasts 5 plays before breaking)
- **Feed** mode — eat from a finite pantry sourced from your inventory
- **Talk** mode — random short dialogue lines
- Mood decays slowly while idle; energy drains from play; bond grows from petting

### Economy
- **Marketplace** at `/marketplace` — foods, boosts, toys, accessories
- **Daily limits** — foods and toys capped at 5 purchases per item per day (resets at midnight)
- **Level + XP system** — every interaction earns XP. Levels unlock higher-tier items and grant +25 gold
- **Passive gold income** — `level + accessory bonus` gold every 2 seconds, with offline catch-up (capped at 1 hour while away)
- **Accessories** — equip for an XP multiplier and additional gold per tick (Velvet Rose, Top Hat, Star Diadem, Royal Crown)

### Shared lore pages
- `/world` — places of the realm (Hatching Grove, Garden of Beginning, etc.)
- `/story` — 7-chapter cosmological narrative
- `/journal` — 10 fragmentary notes from the realm's keepers
- All written as universal realm-keeper texts; no companion required to read

## Routes

| Path           | Description                                                  |
|----------------|--------------------------------------------------------------|
| `/`            | Hero landing with background video                           |
| `/enter`       | "You have arrived" interstitial                              |
| `/signup`      | Google / GitHub / Apple / Guest sign-in flow                 |
| `/journey`     | Egg → 4-frame hatch → flash → companion reveal → naming      |
| `/main`        | The live companion play screen (auth-gated for fresh users)  |
| `/marketplace` | Buyable foods, boosts, toys, accessories                     |
| `/world`       | Lore — places of the realm                                   |
| `/story`       | The cosmological narrative — 7 chapters                      |
| `/journal`     | Pages from the realm's keepers — 10 fragments                |

## Local development

```bash
npm install
cp .env.example .env.local
# fill in NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY
npm run dev
```

Then open http://localhost:3000.

The app degrades gracefully if Supabase env vars are missing — auth disables and state stays in `localStorage` only.

## Supabase setup

1. Create a project at [supabase.com](https://supabase.com)
2. Enable **Anonymous sign-ins** in Authentication settings
3. Configure OAuth providers (Google, GitHub) — needs OAuth apps on each provider
4. Run the schema migration in `supabase/migrations/` via the SQL Editor (creates the `game_states` table with row-level-security)
5. Copy your project's URL and anon key into `.env.local`

## Deployment

The repo is set up for Vercel auto-deploys: every push to `main` triggers a new production build. Set the same `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` env vars in Vercel project settings.

## Notes

- Player state lives in `localStorage` under `petsim:state:v4` (versioned for cache busting) and in Supabase `game_states` keyed by `auth.uid()`.
- Each authenticated user has their own row, isolated by row-level-security.
- Auto-linking of identities by email is **disabled** — signing in with Google vs GitHub creates separate accounts.
- All artwork in `public/` is project-specific.
