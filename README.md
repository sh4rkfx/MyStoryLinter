# LintMyStory

**Die zweite Meinung zu deiner User Story. / A second opinion on your user story.**

LintMyStory checks user stories and acceptance criteria against the story template, INVEST, ISO/IEC/IEEE 29148,
language criteria (requirements smells) and Given/When/Then – also for stories an AI has written.

Three promises the code keeps:

- **Traceable** – every finding names rule, source and a concrete suggestion.
- **Reliable** – same input, same result. Purely rule-based, no AI, no randomness.
- **Private** – no text leaves the device. No login, no server call with user text, no analytics.

This repository is a standalone Next.js project. It will later be integrated into johannesvollmer.de.

## Getting started

Requires Node.js ≥ 22.12.

```bash
npm install
npm run dev        # http://localhost:3000/lintmystory/
```

| Script | Purpose |
|---|---|
| `npm test` | Unit tests (Vitest) |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript |
| `npm run build` | Static export to `out/` |
| `npm run e2e` | Playwright tests against `out/` (run `npm run build` first) |

## Structure

```
src/lib/lintmystory/      engine – pure TypeScript, no UI, no I/O
  index.ts                analyze(), public types
  types.ts                Finding, Span, Result, Principle, Lang …
  lang.ts                 detectLang()
  parse.ts                parseStory(), parseCriteria(), splitBlock(), ticketType(), verb3sg()
  helpers.ts              observable(), isGwd(), steps() …
  spidr.ts                split suggestions (SPIDR)
  implicit.ts             implicit acceptance criteria
  improve.ts              improved version
  wordlists.ts            all word lists DE + EN
  messages/de.ts, en.ts   all finding texts
  sources.ts              source and code per principle
  rules/                  one pure function per rule (template, independent, negotiable, valuable, estimable,
                          small, testable, gwd, iso, language)
  __tests__/              unit, golden and differential tests
  principles.ts           contents of „Die Prinzipien“ (sources marked `TODO: verify` where unchecked)
src/components/lintmystory/
  LintMyStory.tsx         the page as client component (state, check, result)
  Editors.tsx             text fields with marking overlay
  FindingCard.tsx, SpidrPanel.tsx, Improved.tsx, Principles.tsx, Tooltip.tsx, Icons.tsx
  view.ts, marks.ts       pure view logic (chips, summary, overlays) – unit tested
  i18n/de.ts, en.ts       all UI texts
  config.ts               REMEMBER_INPUT (localStorage, default off)
src/app/lintmystory/      route /lintmystory
src/app/fonts/            IBM Plex (woff2, SIL OFL) – self-hosted, no external requests
docs/reference/           the prototype – binding source for rules, word lists and texts
```

## Privacy

The check runs entirely in the browser. The page makes no network request with user text, loads no external scripts or
fonts and stores nothing unless `REMEMBER_INPUT` in `src/components/lintmystory/config.ts` is set to `true` (then only in
this browser's `localStorage`, key `lintmystory:v1`).

## Usage of the engine

```ts
import { analyze } from "@/lib/lintmystory";

const result = analyze(
  "Als User möchte ich Rechnungen schnell als PDF und Excel exportieren, damit es einfacher ist.",
  "",
);
result.findings.map((f) => f.title);
// ["Zu groß", "Keine Akzeptanzkriterien", "Nutzen ist leer", "Rolle zu allgemein", "Vages Wort", "Vergleich ohne Bezug"]
```

## Accessibility

Target: WCAG 2.2 AA. `npm run build && npm run e2e` runs axe (all A + AA tags up to 2.2) in four states on desktop and mobile,
plus tests for target sizes, status shapes, focus visibility, reduced motion, colour use and the keyboard flow.
Automated checks do not cover everything WCAG asks for; a manual screen-reader pass is still advisable.

One deliberate deviation from the prototype: the „Sprache“ chip's accessible name is „Sprache – Sprachkriterien“
(WCAG 2.5.3 Label in Name).

## Reference and tests

`docs/reference/lintmystory-prototyp-referenz.html` is the binding source for all rules, word lists, texts and example stories.
The test oracle (`src/lib/lintmystory/__tests__/oracle.ts`) runs the prototype's engine code, so the port can be compared with it
result by result.

Deviations from the original brief:

- **D1** – unclear pronoun after a sentence end: the prototype marks „. Es“, LintMyStory marks „Es“. The oracle applies
  the same fix (see `DEVIATIONS` in `oracle.ts`) so that the comparison stays exact.
- The prototype contains 45 generic roles and 50 want formulas (the brief mentions 40 and 43). The prototype wins.
