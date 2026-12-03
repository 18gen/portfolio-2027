# portfolio-2027

Gen Ichihashi's portfolio. The home page is an **interactive biography** that the visitor writes. It opens with one sentence, and ⊕ sits at its end:

- **Drag ⊕** ahead of the text and the next words are written toward it, one at a time; drag it back to rewind. Dropped, ⊕ stays put and the text keeps filling until it gets there.
- **Press below the text** to write toward the cursor: a click adds one word, holding keeps going until the text reaches the cursor.
- **Click words** to pick them (a line runs from ⊕ to each); picked words steer what is written next. Changing picks never rewrites text that is already there.
- **Hold ⊕** for the tendency dial (concise, personal, future), which sets the tone of what follows.
- **Double-click ⊕** to drop every pick, or, with nothing picked, to pick a few words at random.

From the keyboard, the words are one tab stop (arrow keys move, Enter or Space picks) and arrow keys on ⊕ write or erase one word at a time.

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
  hooks/               generic React hooks
  features/
    bio/
      model/           pure logic, no React: content, text, generator, reducer (+ tests)
      session.ts       the live state: model, ⊕, pointer, writer loop (read with useSyncExternalStore)
      scene.ts         what to draw for a given state: links, crosshair, readout, chips (+ tests)
      geometry.ts      word boxes → lines, and a point's place in the text (+ tests)
      dial.ts          the tendency dial's maths and shapes (+ tests)
      dom.ts           measuring the laid-out text
      hooks/           pointer and keyboard handling for ⊕, the canvas and the words
      components/      the biography UI
      constants.ts     copy and tuning values
    profile/           name, headline, photo and social links
```

Rendering is pure: the DOM is measured only in layout effects and event handlers, and anything time-based is drawn against a timestamp kept in the session.

## Editing

- **Profile** (name, headline, links): `src/features/profile/profile.ts`. The photo is `public/profile.jpg`.
- **Biography text**: `src/features/bio/model/content.ts`. `SEED_TEXT` is the fixed first sentence; `CANDIDATES` are the sentences the generator can write. The sentences marked as placeholders only restate the real facts and should be replaced.
- **Copy and feel** (labels, gesture distances, writing speed, dial size): `src/features/bio/constants.ts`.

## Generation

Words come from a `Generator` (`src/features/bio/model/types.ts`). Today that is `mockGenerator`, which continues the best-scoring hand-written candidate given the picked words and the tendencies. An LLM-backed generator can replace it without touching the UI; the reducer takes the generator as an argument.

The UI lays out what would be written next invisibly, so each word can appear exactly where ⊕ passes it. A real model therefore needs to produce a few words ahead of the visible text, and the projection should be refreshed when picks or tendencies change.
