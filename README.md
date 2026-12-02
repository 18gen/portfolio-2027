# portfolio-2027

Gen Ichihashi's portfolio. The home page is an **interactive biography**: drag any word up or down to weight it, then drag the caret at the end of the text to write the next words with those weights (left erases). Changing a weight never rewrites text that is already there.

## Setup

Requires Node 24 (see `.nvmrc`).

```bash
npm install
npm run dev
```

| Script | |
| --- | --- |
| `npm run dev` | Dev server on http://localhost:3000 |
| `npm run build` | Production build |
| `npm run lint` | ESLint (Next.js + React Compiler rules) |
| `npm run typecheck` | TypeScript |
| `npm test` | Vitest |

Stack: Next.js 16 (App Router), React 19, Tailwind CSS 4, shadcn/ui on Base UI.

## Layout

```
src/
  app/                 page, layout, global styles and theme tokens, favicon
  components/ui/       shadcn components (regenerate with `npx shadcn add`)
  hooks/               generic React hooks (pointer drag, anchored overlays, media queries, …)
  features/
    bio/
      model/           pure logic, no React: text, weights, generator, reducer (+ tests)
      hooks/           word, caret and first-visit demo behaviour
      components/      the biography UI
      constants.ts     copy and tuning values
    profile/           name, headline, photo and social links
```

## Editing

- **Profile** (name, headline, links): `src/features/profile/profile.ts`. The photo is `public/profile.jpg`.
- **Biography text**: `src/features/bio/model/content.ts`. `SEED_TEXT` is the fixed first sentence; `CANDIDATES` are the sentences the generator can write.
- **Copy and feel** (labels, drag distances, timings): `src/features/bio/constants.ts`.

## Generation

Words come from a `Generator` (`src/features/bio/model/types.ts`). Today that is `mockGenerator`, which picks the next word from the hand-written candidates using the current weights. An LLM-backed generator can replace it without touching the UI; the reducer takes the generator as an argument.
