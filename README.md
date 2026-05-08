# Pet·Sim

A cinematic pet-simulator built with Next.js. Hatch a companion, name them,
and tend a small life — petting, playing fetch, feeding, and earning gold to
spend in the marketplace. Stats decay, toys break, food runs out, and the
realm slowly tells its own story across `World`, `Story`, and `Journal`.

## Stack

- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS 3
- Persisted player state in `localStorage`

## Features

- Cinematic dark hero with a Cloudinary background video
- Sign-up flow with Google / GitHub / Apple buttons (visual only — no auth backend yet)
- Hatching sequence (4-frame sprite + screen-flash explosion) → companion reveal → naming
- Live game loop on `/main`:
  - Companion walks back and forth after 10 s of inactivity
  - **Pet** mode — click to spawn hearts (capped at 50 / 2 hours)
  - **Play** mode — throw a ball, the companion runs to fetch (toys break after 5 plays)
  - **Feed** mode — eat from a finite pantry (foods are limited, must be re-bought)
  - **Talk** mode — random dialogue lines
  - Mood decays slowly while idle
- **Marketplace** — foods, boosts, toys, accessories. Foods + toys capped at 5 purchases per day per item
- **Level + XP system** — every interaction earns XP, levels unlock new items and grant +25 gold
- **Passive gold income** — `level + accessory bonus` gold every 2 seconds, with offline catch-up
- **Accessories** — equip for an XP multiplier and additional gold per tick
- Shared lore pages — `/world`, `/story`, `/journal` — written as universal realm-keeper texts (no companion required)

## Routes

| Path           | Description                                                  |
|----------------|--------------------------------------------------------------|
| `/`            | Hero landing                                                 |
| `/enter`       | "You have arrived" interstitial                              |
| `/signup`      | OAuth provider buttons + guest path                          |
| `/journey`     | Egg → 4-frame hatch → flash → companion reveal → naming      |
| `/main`        | The live companion play screen                               |
| `/marketplace` | Buyable foods, boosts, toys, accessories                     |
| `/world`       | Lore — places of the realm                                   |
| `/story`       | The cosmological narrative — 7 chapters                      |
| `/journal`     | Pages from the realm's keepers — 10 fragments                |

## Local development

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Notes

- Player state lives in `localStorage` under `petsim:state:v3`. Clearing storage resets the save.
- OAuth buttons are visual placeholders — wiring real auth (Supabase / NextAuth) is the next step.
- All artwork in `public/` is project-specific.
