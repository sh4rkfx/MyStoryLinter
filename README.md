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
| `npm run build:embed` | Static export for the website: assets under `/lintmystory/_next/`; `NOINDEX=1` adds `noindex, nofollow` |
| `npm run test:scripts` | Unit tests for the release planning (`scripts/release.mjs`) |
| `npm run test:build` | Builds both exports and checks them (leaves the standalone build in `out/`) |
| `npm run e2e` | Playwright tests against `out/` (run `npm run build` first) |
| `npm run og` | Re-render `public/og/lintmystory-{de,en}.png` after changing teaser texts |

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
  rules/                  one pure function per rule (template, minimal, independent, negotiable, valuable,
                          estimable, small, twice, testable, dupcrit, gwd, iso, language)
  __tests__/              unit, golden and differential tests
  principles.ts           contents of „Die Prinzipien“ (ISO 29148 section numbers still marked `TODO: verify`; INVEST link verified)
src/components/lintmystory/
  LintMyStory.tsx         the page as client component (state, check, result)
  Editors.tsx             text fields with marking overlay
  FindingCard.tsx, SpidrPanel.tsx, Improved.tsx, Principles.tsx, Tooltip.tsx, Icons.tsx
  view.ts, marks.ts       pure view logic (chips, summary, overlays) – unit tested
  i18n/de.ts, en.ts       all UI texts
  config.ts               REMEMBER_INPUT (localStorage, default off)
src/components/lintmystory-teaser/
  Teaser.tsx              homepage teaser (DE/EN), server component, no client JS
  texts.ts                teaser texts and the excerpt of a real check (guarded by a test against analyze())
src/app/page.tsx          preview of the teaser (DE + EN)
src/app/lintmystory/      route /lintmystory with metadata (canonical, Open Graph, Twitter card)
src/app/site.ts           SITE_URL for canonical and Open Graph links
public/og/                preview images 1200 × 630, DE and EN (generated, checked in)
scripts/og.ts             renders the preview images with Playwright (`npm run og`)
e2e/                      Playwright: axe, keyboard, layout, teaser, metadata
src/app/fonts/            IBM Plex (woff2, SIL OFL) – self-hosted, no external requests
docs/reference/           the prototype – binding source for rules, word lists and texts
```

## Embedding in johannesvollmer.de

The website does not copy the tool's code. Its deploy workflow clones a **tagged release** of this repository, runs
`npm run build:embed` and copies `out/lintmystory/` (the page) and `out/_next/` (as `/lintmystory/_next/`) plus
`out/og/` into its own upload. To ship a new version: raise `version` in `package.json` (and the CHANGELOG), merge – the workflow `release`
tags `v<version>` and publishes a GitHub release – then raise the pinned tag in the website repository.

Every push and pull request runs the workflow `ci` (lint, typecheck, unit tests, both builds, E2E). It checks the
code out with plain `git fetch`, because `actions/checkout` cannot fetch repositories with SHA-256 object IDs.

## Moving the teaser into the website

`src/components/lintmystory-teaser/` imports nothing outside its folder (a test enforces this). Copy the folder and use

```tsx
<LintMyStoryTeaser lang="de" href="/lintmystory/" />
```

It uses the font variables `--font-plex-sans`, `--font-plex-condensed` and `--font-plex-mono` if the site defines them.
„Die Prinzipien ansehen“ links to `#prinzipien`; the tool page opens that section when it is loaded with this hash.
The preview images are static PNGs (no `next/og`, no server). Copy `public/og/` and the `metadata` in
`src/app/lintmystory/page.tsx`; check `SITE_URL` and the trailing slash against the website's settings.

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
- **D2** – German want without a verb („Ich will einen roten Button!“): the prototype derives „Gegeben [Ausgangslage],
  wenn ich einen roten Button, dann …“. LintMyStory derives „Gegeben [Ausgangslage], wenn [Auslöser], dann [beobachtbares
  Ergebnis] – Ziel: „einen roten Button“.“ (as English already does), and nothing when own criteria are entered, because
  those are already rewritten as Given/When/Then templates. Wants ending in a verb are unchanged. Applied to the oracle as
  `D2a`/`D2b` ([#14](https://github.com/sh4rkfx/MyStoryLinter/issues/14)).
- **D3** – leading tag, ticket key or list marker („[Analytics] Als …“, „PROJ-123: Als …“, „* As a …“): the prototype
  misses the role and reports an incomplete template. LintMyStory replaces such a prefix by spaces before checking, so
  positions stay valid. Basis: AQUSA's well-formed rule lost 56 of 60 false positives to such prefixes (Lucassen et al.,
  REJ 2016). Applied to the oracle as `D3` ([#17](https://github.com/sh4rkfx/MyStoryLinter/issues/17)).
- **D4** – „Zu groß“ because of „und/oder“: the prototype counts every „und“, „oder“, „sowie“, „/“ and „&“ in the want,
  so „Preise in Euro und Dollar und Franken sehen“ or „Q&A-Einträge und FAQ/Hilfe-Seiten“ are reported as too big.
  LintMyStory still needs ≥ 2 of them, but at least one must join two activities (DE: infinitive before the conjunction
  and at the end of the following part; EN: the following part has ≥ 2 words and does not start with an article,
  determiner, number, format or channel). „/“ and „&“ inside a word (R&D, km/h, FAQ/Hilfe) do not count unless both
  neighbours are German infinitives („anlegen/bearbeiten/löschen“); in English they never count, because there is no
  English verb list. If only terms are joined and nothing else makes the story too big, a question „Mehrere Dinge im
  Wunsch?“ / “Several things in the want?” (weight 3) appears instead. Basis: AQUSA's atomic rule had 51 % precision
  and improved by requiring a verb on both sides (Lucassen et al., REJ 2016). Known limit: word lists only, no
  part-of-speech tagger. Applied to the oracle as `D4a`–`D4e` ([#18](https://github.com/sh4rkfx/MyStoryLinter/issues/18)).
- **D5** – template variants: the prototype misses „I would like to be able to“, „I'd love to“, the „we … to be able
  to“ forms, „soll ich“/„sollte ich“/„sollen wir“/„sollten wir“ and „, um sie ab**zu**legen“ (zu inside a separable verb
  after a known prefix, only after a comma). It also takes a want formula from the benefit clause („I'd love to export
  invoices so that I **can** file them“ → want „file them“). LintMyStory adds these 12 want formulas, accepts the
  infixed „zu“ and skips a want formula that follows the benefit keyword without a comma or sentence end in between.
  Basis: template deviations caused most false positives of AQUSA's well-formed rule (Lucassen et al., REJ 2016).
  Applied to the oracle as `D5a`–`D5e` ([#20](https://github.com/sh4rkfx/MyStoryLinter/issues/20)).
- **D6** – superlatives and sweeping words („beste“, „alle“, „immer“, „every“): the prototype reports a finding.
  LintMyStory asks a question („Superlativ oder Pauschalaussage?“), because such words are often intended; language
  questions add no placeholder to the improved version. Basis: Smella confirmed 49 % of superlative findings (Femmer
  et al. 2017); for quantifiers like „alle“ there is no separate value, so including them is a judgement. Applied to the
  oracle as `D6a`–`D6f` ([#21](https://github.com/sh4rkfx/MyStoryLinter/issues/21)).
- **D7** – comparison without reference: besides „als/than“, LintMyStory also skips a comparison when a number stands in
  the same clause („5 MB oder weniger“) or when the clause is a condition („wenn/falls/sobald/sofern/solange/gegeben/
  angenommen“, „if/when/whenever/once/as long as/given/unless“ before it). Clauses end at „, ; : . ! ?“, a line break,
  „dann“ or „then“, so the result part after a condition is still checked. Basis: in Smella (Femmer et al. 2017) 48 %
  of comparison findings were relevant, and about half of the false positives were conditions or comparisons with a
  fixed number. Applied to the oracle as `D7a`/`D7b` ([#22](https://github.com/sh4rkfx/MyStoryLinter/issues/22)).
- **D8** – negation: not reported inside a condition (same clauses and condition words as D7), e.g. „Gegeben ich bin
  nicht angemeldet“ or „wenn kein Netz besteht“; a precondition or trigger may be negative, the expected result should
  not. Basis: in Smella (Femmer et al. 2017) 33 % of negation findings were relevant. Applied to the oracle as `D8`
  ([#23](https://github.com/sh4rkfx/MyStoryLinter/issues/23)).
- **D9** – German unclear pronoun at the start of a sentence: the prototype reports every „Es“/„Dies“. LintMyStory
  skips expletive „es“ („Es gibt“, „Es geht um“, „Es handelt sich“, „Es ist/soll … möglich/nötig/notwendig/
  erforderlich/wichtig“) and reports a finding only when the sentence before holds at least two nouns (capitalised
  words that do not start it); otherwise it asks („Unklares Pronomen?“). English „It“/„This“ is unchanged. Basis: in
  Smella (Femmer et al. 2017, mainly German specifications) 26 % of vague-pronoun findings were relevant; ambiguous
  pronouns do change how readers understand requirements (Frattini et al. 2024), so the rule stays. Applied to the
  oracle as `D9a`–`D9c` ([#24](https://github.com/sh4rkfx/MyStoryLinter/issues/24)). The example preset
  „beispiel“ now gives 11 findings and 1 question instead of 12 findings.
- **D10** – new rule „Mehr als Rolle, Wunsch und Nutzen“ (QUS „minimal“, principle Vorlage): text in round brackets,
  text after „;“ and asides after a spaced dash („ – “, „ — “, „ - “, up to a closing dash or the sentence end) in the
  story. Not reported: brackets inside a word („Sachbearbeiter(in)“), hyphens in words, the criteria field. Basis: such
  additions are frequent, and 70 % of AQUSA's minimal findings were relevant (Lucassen et al., REJ 2016). Not in the
  prototype; added to the oracle as `D10a`–`D10c` ([#26](https://github.com/sh4rkfx/MyStoryLinter/issues/26)).
- **D11** – new rule „Zwei Stories in einem Text“ (QUS „atomic“, principle S): two or more want formulas in the story;
  after the benefit keyword a formula only counts in a new sentence, so „damit …, und so kann ich …“ stays one story.
  The second formula is marked. Not in the prototype; added to the oracle as `D11a`–`D11c`
  ([#27](https://github.com/sh4rkfx/MyStoryLinter/issues/27)).
- **D12** – dependency question also for a Jira key or a number of at least 4 digits after a reference word („siehe“,
  „vgl.“, „wie in“, „wie bei“, „see“, „cf.“, „as in“): „siehe 98059“, „wie in PROJ-123“. Numbers with a unit or percent
  („siehe 2000 Zeilen“) are quantities and do not count. Basis: QUS treats such references as dependency signals
  (Lucassen et al., REJ 2016). Applied to the oracle as `D12` ([#28](https://github.com/sh4rkfx/MyStoryLinter/issues/28)).
- **D13** – new rule „Kriterium doppelt“ (QUS „unique“ applied to criteria, principle T): a criterion equal to an earlier
  one, ignoring case, whitespace, list markers and closing punctuation; each repetition is marked once. Not in the
  prototype; added to the oracle as `D13a`–`D13c` ([#29](https://github.com/sh4rkfx/MyStoryLinter/issues/29)).
- **D14** – new rule „Reihenfolge Gegeben → Wenn → Dann“ (principle G/W/D): a criterion that names all three parts, but
  where the first „Gegeben/Angenommen/Given“ does not come before the first „Wenn/Sobald/When“ or that one not before the
  first „Dann/Then“. Keywords count only as whole words („gegebenenfalls“, „whenever“ do not). Basis: gherkin-lint
  checks the logical keyword order. Not in the prototype; added to the oracle as `D14a`–`D14c`
  ([#31](https://github.com/sh4rkfx/MyStoryLinter/issues/31)).
- **D15** – new question „Mehr als ein Auslöser?“ (principle G/W/D): two or more „wenn/sobald/when“ (whole words, after
  the first „Gegeben/Given“) in one criterion; „wenn möglich/nötig/erforderlich“ do not count. A question, because some
  teams write several triggers on purpose. Basis: gherkin-lint can limit a scenario to one „When“. Not in the
  prototype; added to the oracle as `D15a`–`D15c` ([#32](https://github.com/sh4rkfx/MyStoryLinter/issues/32)).
- „Die Prinzipien“ / “The principles”: the lists of automatic checks on the cards follow D4, D6–D8 and D10–D15 and
  therefore differ from the prototype ([#30](https://github.com/sh4rkfx/MyStoryLinter/issues/30)).
- The prototype contains 45 generic roles and 50 want formulas (the brief mentions 40 and 43). The prototype wins; D5 adds
  12 want formulas (62 in total).
