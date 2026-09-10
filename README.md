# Psyverse Genesis · 创世实验室

A playable, in-browser civilization experiment. You lead five advisors — each a
different way of thinking — through twelve choices, building a small settlement
where humans and agents collaborate under finite resources and shifting
conditions.

带领五位拥有不同思考方式的顾问，在十二次选择中，建造一个人类与 Agent 协作的小型社区。

## Links

- **Local:** `npm run dev` → http://localhost:5190
- **Back to Psyverse:** https://psyverse.fun/

## Stack

Vite · React 18 · TypeScript. Core simulation is a pure, UI-free engine
(`src/game/`); the interface (`src/components/`) is layered on top. No backend,
no auth, no database — game state, history, and saves live in `localStorage`.

## Design

- **Six states** — Energy & Materials are producible/consumable resources;
  Knowledge, Trust, Ecology, and Wellbeing are bounded 0–100 state values.
- **Three scenarios** (Island / Desert Research / Digital Nomad) with different
  initial resources and gameplay modifiers — not just reskins.
- **Five advisors** map the five elements (Metal/Wood/Water/Fire/Earth) onto
  decision perspectives, each speaking to the *current* situation.
- **Deterministic events** — a fixed seeded RNG means the same seed + the same
  choices reproduce the same run.
- **Three choices per turn**, every action a trade-off, and an always-available
  recovery move so the game can never softlock.
- **Twelve turns** then a "world archive" computed from real state and choice
  history — no random labels.

## Run

```bash
npm install
npm run dev        # develop
npm test           # engine tests (no softlock / no negative / reproducible)
npm run build      # production build
```

## About

A rule-driven creative simulation. The advisors are fictional characters and
outcomes do not predict reality.

Part of the [Psyverse](https://psyverse.fun) portfolio by
[Gewenbo](https://psyverse.fun).
