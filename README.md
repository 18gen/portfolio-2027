# portfolio-2027

Gen Ichihashi's portfolio, in English (`/`) and Japanese (`/ja`). The home page has four tabs: Biography, Experience, Work and Articles. The selected tab is a white pill that springs into place, and the tab row stays at the top of the window as the page scrolls (level with the profile on wide screens; on phones under the name, which stays at the top too, with a small photo popping in beside it). On a touch screen the panels can also be swiped sideways to the next tab. Every panel is rendered on the server, so its text is in the HTML.

The Biography tab is an **interactive biography** that the visitor writes. It opens with one sentence, and ⊕ sits at its end:

- **Drag ⊕** ahead of the text and the next words are written toward it, one at a time; drag it back to rewind. Dropped, ⊕ stays put and the text keeps filling until it gets there.
- **Press below the text** to write toward the cursor: a click adds one word, holding keeps going until the text reaches the cursor.
- **Click words** to pick them (a line runs from ⊕ to each); picked words steer what is written next. Changing picks never rewrites text that is already there.
- **Hold ⊕** for the tendency dial (concise, personal, future), which sets the tone of what follows.
- **Double-click ⊕** to drop every pick, or, with nothing picked, to pick a few words at random.

From the keyboard, the words are one tab stop (arrow keys move, Enter or Space picks) and arrow keys on ⊕ write or erase one word at a time.

The biography's text is English on both language versions; the words around it are translated.

## For search engines and AI assistants

The biography is written in the browser, so crawlers only see its first sentence. The facts are also published as plain text:

| | |
| --- | --- |
| `/ai`, `/ja/ai` | A plain profile page with no client script, meant to be quoted |
| JSON-LD | `ProfilePage` and `Person` (with the Japanese name and its reading) on the home and /ai pages |
| `/llms.txt` | The same facts as Markdown |
| `/robots.txt`, `/sitemap.xml` | All crawlers allowed, AI training crawlers included; both languages listed with hreflang |

"Ask AI about me", under the social links, opens on hover or click: ask ChatGPT with a prepared question, copy the same question for Claude, or open /ai.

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

Set `SITE_URL` (e.g. `https://example.com`) in production: canonical links, JSON-LD, llms.txt and the sitemap are built from it. On Vercel the production domain is used when it is not set; otherwise it falls back to `http://localhost:3000`.

Stack: Next.js 16 (App Router), React 19, Tailwind CSS 4, shadcn/ui on Base UI.

## Layout

```
src/
  app/
    (en)/              English pages (/ and /ai) and their root layout
    (ja)/ja/           Japanese pages (/ja and /ja/ai); (ja)/layout.tsx is their root layout
    llms.txt/, robots.ts, sitemap.ts, global-not-found.tsx
    globals.css        global styles and theme tokens (incl. the spring easing)
  components/ui/       shadcn components (regenerate with `npx shadcn add`)
  hooks/               generic React hooks
  features/
    site/              the home page, the shared <html>, metadata, SITE_URL
    sections/          the tabs (section-tabs.tsx) and the Experience, Work and Articles lists
    i18n/              locales, interface copy in both languages, the language switch
    ai/                /ai page, JSON-LD, llms.txt and "Ask AI about me"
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
    profile/           the facts about Gen: names, headline, summary, status, links
```

Rendering is pure: the DOM is measured only in layout effects and event handlers, and anything time-based is drawn against a timestamp kept in the session.

## Editing

- **Profile** (names, headline, summary, status, links): `src/features/profile/profile.ts`. The home page, /ai, JSON-LD and llms.txt are all built from it; bump `updated` when a fact changes. The photo is `public/profile.jpg`.
- **Experience**: `EXPERIENCE` in `src/features/sections/content.ts`: the jobs (role, company, first and last month, what was done, tools), the schools and the year of birth, in English and Japanese. The timeline works out its own order, lanes and colours from the months: the nearest lane beside main is orange, the next yellow, the next red. A logo is a square picture in `public/experience`; an entry without one has no tile.
- **Work, Articles**: `WORK` and `ARTICLES` in the same file, each entry in English and Japanese, with pictures and videos in `public/work` and `public/articles`. Entries marked `draft: true` are placeholders in [brackets]: the home page shows them, while /ai, JSON-LD and llms.txt leave them out. Replace the text and remove the flag.
- **Interface copy** (tab names, the Ask AI menu, /ai headings) in both languages: `src/features/i18n/messages.ts`.
- **Biography text**: `src/features/bio/model/content.ts`. `SEED_TEXT` is the fixed first sentence; `CANDIDATES` are the sentences the generator can write. The sentences marked as placeholders only restate the real facts and should be replaced.
- **Copy and feel** (labels, gesture distances, writing speed, dial size): `src/features/bio/constants.ts`.

## Generation

Words come from a `Generator` (`src/features/bio/model/types.ts`). Today that is `mockGenerator`, which continues the best-scoring hand-written candidate given the picked words and the tendencies. An LLM-backed generator can replace it without touching the UI; the reducer takes the generator as an argument.

The UI lays out what would be written next invisibly, so each word can appear exactly where ⊕ passes it. A real model therefore needs to produce a few words ahead of the visible text, and the projection should be refreshed when picks or tendencies change.
