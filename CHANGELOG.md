# Changelog

All notable changes to this project are documented here. The project follows [Semantic Versioning](https://semver.org/).

## [0.13.0] – 2026-12-09

Story: [#34 LintMyStory on GitHub Pages](https://github.com/sh4rkfx/MyStoryLinter/issues/34)

### Added
- `npm run build:pages`: static export for https://sh4rkfx.github.io/MyStoryLinter/. Every URL carries the path `/MyStoryLinter`; the start page is the tool itself. Canonical and Open Graph URLs point to the Pages address.
- Workflow `pages.yml` publishes the export on every push to `main`, after lint, type check and tests.

### Removed
- `npm run build:embed`. The website no longer embeds LintMyStory; it links to GitHub Pages and forwards `johannesvollmer.de/lintmystory/` there.

## [0.12.0] – 2026-12-08

Story: [#32 G/W/D: question for more than one trigger per criterion](https://github.com/sh4rkfx/MyStoryLinter/issues/32)

### Added
- Question „Mehr als ein Auslöser?“ / “More than one trigger?” when a criterion names two or more triggers („wenn“, „sobald“, „when“). The G/W/D card lists the check.
- Documented deviation **D15** (README); the oracle applies it, and two corpus cases cover it.

## [0.11.0] – 2026-12-08

Story: [#31 G/W/D: parts in the order Given → When → Then](https://github.com/sh4rkfx/MyStoryLinter/issues/31)

### Added
- Rule „Reihenfolge Gegeben → Wenn → Dann“ / “Order Given → When → Then”: a criterion that names all three parts in another order is pointed out, with the template to reorder it. The G/W/D card lists the check.
- Documented deviation **D14** (README); the oracle applies it, and two corpus cases cover it.

## [0.10.1] – 2026-12-08

Story: [#30 Principle cards list the checks as they are now](https://github.com/sh4rkfx/MyStoryLinter/issues/30)

### Fixed
- The cards in „Die Prinzipien“ / “The principles” list the checks as the tool performs them: brackets and notes (Vorlage), „siehe PROJ-123“ (I), and/or only for activities and two stories in one text (S), duplicated criteria (T), and the weighting of superlatives, comparisons, negations and pronouns (Sprache).

## [0.10.0] – 2026-12-08

Story: [#29 New rule: duplicated acceptance criterion](https://github.com/sh4rkfx/MyStoryLinter/issues/29)

### Added
- Rule „Kriterium doppelt“ / “Criterion duplicated”: a criterion that repeats an earlier one (ignoring case, whitespace, list markers and closing punctuation) is pointed out once per repetition.
- Documented deviation **D13** (README); the oracle applies it, and two corpus cases cover it.

### Changed
- README: the rule list names the new rule files `minimal`, `twice` and `dupcrit`.

## [0.9.0] – 2026-12-08

Story: [#28 Dependency question for bare ticket numbers and Jira keys](https://github.com/sh4rkfx/MyStoryLinter/issues/28)

### Added
- „Abhängigkeit erwähnt“ / “Dependency mentioned” also for „siehe 98059“, „vgl. 98059“, „wie in PROJ-123“, “see PROJ-123” and similar – a Jira key or a number of at least 4 digits after a reference word. Quantities with a unit or percent do not count.
- Documented deviation **D12** (README); the oracle applies it, and two corpus cases cover it.

## [0.8.0] – 2026-12-08

Story: [#27 New rule: story template twice in one text](https://github.com/sh4rkfx/MyStoryLinter/issues/27)

### Added
- Rule „Zwei Stories in einem Text“ / “Two stories in one text”: a second want formula („Als Leiterin möchte ich …“, „Außerdem möchte ich …“, “and I want to …”) is pointed out, with the suggestion to split the text there.
- Documented deviation **D11** (README); the oracle applies it, and three corpus cases cover it.

## [0.7.0] – 2026-12-08

Story: [#26 New rule: brackets and notes in the story (minimal)](https://github.com/sh4rkfx/MyStoryLinter/issues/26)

### Added
- Rule „Mehr als Rolle, Wunsch und Nutzen“ / “More than role, want and benefit”: brackets, notes after „;“ and asides after a spaced dash in the story are pointed out, with the suggestion to move them to the description or the acceptance criteria.
- Documented deviation **D10** (README); the oracle applies it, and three corpus cases cover it.

## [0.6.11] – 2026-12-08

Story: [#24 Language: German pronoun rule only for real ambiguity](https://github.com/sh4rkfx/MyStoryLinter/issues/24)

### Changed
- German expletive „es“ („Es gibt …“, „Es soll möglich sein …“, „Es ist wichtig …“) is no longer reported as an unclear pronoun.
- German „Es“/„Dies“ at the start of a sentence is a finding only when the sentence before holds at least two nouns; otherwise it is a question „Unklares Pronomen?“. English is unchanged.
- The example „beispiel“ now shows 11 findings and 1 question.
- Documented deviation **D9** (README); the oracle applies it, and two corpus cases cover it.

## [0.6.10] – 2026-12-08

Story: [#23 Language: no negation finding in a condition or precondition](https://github.com/sh4rkfx/MyStoryLinter/issues/23)

### Changed
- „Verneinung“ / “Negation” is no longer reported in a condition or precondition („Gegeben ich bin nicht angemeldet“, „wenn kein Netz besteht“, “if no answer arrives”). The „dann“/„then“ part is still checked.
- Documented deviation **D8** (README); the oracle applies it, and two corpus cases cover it.

## [0.6.9] – 2026-12-08

Story: [#22 Language: no comparison finding with a number or in a condition](https://github.com/sh4rkfx/MyStoryLinter/issues/22)

### Changed
- „Vergleich ohne Bezug“ / “Comparison without reference” is no longer reported when a number stands in the same clause („5 MB oder weniger“) or inside a condition („Wenn mehr Nutzer angemeldet sind, …“). The „dann“/„then“ part is still checked.
- Documented deviation **D7** (README); the oracle applies it, and two corpus cases cover it.

## [0.6.8] – 2026-12-08

Story: [#21 Language: superlatives become a question](https://github.com/sh4rkfx/MyStoryLinter/issues/21)

### Changed
- Superlatives and sweeping words („beste“, „alle“, „immer“, „every“, „always“) are asked about („Superlativ oder Pauschalaussage?“) instead of reported as a finding.
- Language questions add no placeholder to the improved version.
- Documented deviation **D6** (README); the oracle applies it, and two corpus cases cover it.

## [0.6.7] – 2026-12-08

Story: [#20 Story template: recognise common want and benefit variants](https://github.com/sh4rkfx/MyStoryLinter/issues/20)

### Fixed
- The want formulas „I would like to be able to“, „I'd like to be able to“, „I would love to“, „I'd love to“, „we want/need/would like to be able to“, „soll ich“, „sollte ich“, „sollen wir“ and „sollten wir“ are recognised.
- „…, um sie abzulegen“ counts as benefit („zu“ inside a separable verb); „um 8 Uhr“ still does not.
- A want formula in the benefit clause („so that I can …“) is no longer taken as the want.
- Documented deviation **D5** (README); the oracle applies it, and six corpus cases cover it.

## [0.6.6] – 2026-12-08

Story: [#18 „Zu groß“: count and/or only when they join activities](https://github.com/sh4rkfx/MyStoryLinter/issues/18)

### Changed
- „Zu groß“ / “Too big” counts „und/oder“, „/“ and „&“ in the want only when at least one of them joins two activities. „Preise in Euro und Dollar und Franken sehen“ is no longer too big; „Touren planen und Fahrer zuweisen und Fahrzeuge buchen“ still is. Formats, channels, several roles and more than 8 criteria are unchanged.
- „/“ and „&“ inside a word (R&D, Q&A, km/h, FAQ/Hilfe) no longer count, except between German infinitives („anlegen/bearbeiten/löschen“).

### Added
- Question „Mehrere Dinge im Wunsch?“ / “Several things in the want?” when only terms are joined twice or more and nothing else makes the story too big.
- Documented deviation **D4** (README); the oracle applies it, and seven corpus cases cover it.

## [0.6.5] – 2026-12-08

Story: [#17 Story template: ignore leading tag, ticket key or list marker](https://github.com/sh4rkfx/MyStoryLinter/issues/17)

### Fixed
- A leading `[tag]`, ticket key (`ABC-123`, `#123`, optionally with „:“) or list marker (`-`, `*`, `•`) no longer hides the story template. „[Analytics] Als Marketing-Analystin möchte ich …“ is checked like the story without the prefix; markings keep their positions, and the story's own `#123` is not reported as a reference.
- Documented deviation **D3** (README); the oracle applies it, and five corpus cases cover it.

## [0.6.4] – 2026-12-08

Story: [#16 INVEST link: canonical URL instead of ?p=67](https://github.com/sh4rkfx/MyStoryLinter/issues/16)

### Fixed
- The INVEST cards link to `https://xp123.com/invest-in-good-stories-and-smart-tasks/`. The old post-ID link answered HTTP 301 to this URL, which the page declares as canonical (checked 2026-12-08). Its `TODO: verify` marker is removed; the ISO 29148 section numbers remain unverified and marked.

## [0.6.3] – 2026-12-07

Story: [#14 Derived criterion for a German want without a verb](https://github.com/sh4rkfx/MyStoryLinter/issues/14)

### Fixed
- A German want without a verb („Ich will einen roten Button!“) no longer derives the broken criterion „Gegeben [Ausgangslage], wenn ich einen roten Button, dann …“. It now names the goal: „Gegeben [Ausgangslage], wenn [Auslöser], dann [beobachtbares Ergebnis] – Ziel: „einen roten Button“.“
- With own criteria entered, that goal line is left out, because the own criteria are already rewritten as Given/When/Then templates (no near-duplicate line in the improved version).
- Wants ending in a verb, English stories, formats, channels, speed, ease, correctness and rule criteria are unchanged.

### Changed
- Documented deviation **D2** from the prototype (README); the oracle applies it as `D2a`/`D2b`, and the differential corpus covers it.

## [0.6.2] – 2026-12-07

Story: [#12 Tag and release every new version on main automatically](https://github.com/sh4rkfx/MyStoryLinter/issues/12)

### Added
- Workflow `release`: on every push to `main` it tags each version of `package.json` that has no tag yet (on the first commit of `main` that carries it) and publishes a GitHub release with the matching CHANGELOG section. Existing tags are never moved; only the highest version is marked as latest. Missing earlier tags (`v0.1.0`, `v0.6.0`, `v0.6.1`) are added on the first run.
- `scripts/release.mjs` with the pure planning functions and `npm run test:scripts` (also run by `ci`).

## [0.6.1] – 2026-12-07

Story: [#10 Embedding in johannesvollmer.de: CI, asset prefix, noindex, release tags](https://github.com/sh4rkfx/MyStoryLinter/issues/10)

### Added
- GitHub Actions workflow `ci`: lint, typecheck, unit tests, both static builds and the E2E tests on every push and pull request. The checkout uses plain `git fetch`, because `actions/checkout` cannot fetch SHA-256 repositories.
- `npm run build:embed`: static export with `ASSET_PREFIX=/lintmystory`, so every asset lives under `/lintmystory/_next/` and the export can be copied into the website.
- `NOINDEX=1` at build time adds `noindex, nofollow` to the tool page (for the website's test environment).
- `npm run test:build` (`scripts/__tests__/build.test.mjs`): builds both exports and checks asset paths and the robots tag.
- Releases are tagged from now on (`v0.6.1`), so the website can pin a version.

## [0.6.0] – 2026-12-07

Story: [#7 Teaser, preview image, metadata](https://github.com/sh4rkfx/MyStoryLinter/issues/7)

### Added
- Teaser component `LintMyStoryTeaser` (DE/EN): eyebrow, name, core sentence, sentence on the principles, three promises with symbols, „Story prüfen“, „Die Prinzipien ansehen“, excerpt of a real check („4 von 6 Hinweisen“). Self-contained, no client JS; text first and excerpt below on narrow screens.
- Static preview images `public/og/lintmystory-de.png` and `-en.png` (1200 × 630), rendered by `npm run og` from the teaser texts with the self-hosted fonts.
- Metadata for `/lintmystory`: title, description with the core sentence, canonical, Open Graph and Twitter card (`summary_large_image`); `SITE_URL` in `src/app/site.ts`.
- The tool page opens „Die Prinzipien“ when loaded with `#prinzipien`.
- The homepage of this project shows the teaser in both languages.

### Changed
- `tsconfig.json`: `allowImportingTsExtensions` (with `noEmit`) so that `scripts/og.ts` can import the teaser texts directly.

## [0.5.2] – 2026-12-07

Story: [#5](https://github.com/sh4rkfx/MyStoryLinter/issues/5) – closing a test gap.

### Added
- `storage.test.tsx`: with `REMEMBER_INPUT` switched on (mocked for this file only), the input is stored under `lintmystory:v1` and restored; a throwing or corrupt `localStorage` does not break the page.

## [0.5.1] – 2026-12-07

Stories: [#4](https://github.com/sh4rkfx/MyStoryLinter/issues/4), [#5](https://github.com/sh4rkfx/MyStoryLinter/issues/5) – closing test gaps.

### Added
- `e2e/layout.spec.ts`: two columns on desktop, stacked on mobile; the story overlay stays congruent with the textarea and grows with it.
- `principles.test.ts`: 12 principle cards per language; every unverified source (ISO 5.2.5, 5.2.7, INVEST link) carries `TODO: verify`.

## [0.5.0] – 2026-12-07

Story: [#6 Accessibility WCAG 2.2 AA](https://github.com/sh4rkfx/MyStoryLinter/issues/6)

### Added
- Playwright E2E suite (`e2e/`) against the static export, desktop (Chrome) and mobile (Pixel 7): axe checks for WCAG 2.0/2.1/2.2 A + AA in empty state, after a check with all cards and SPIDR open, with open principles in English with an open tooltip, and in the non-story state.
- E2E tests for target sizes (≥ 44 px primary controls, ≥ 24 px every button), status shapes, border styles, terracotta never as text colour, `prefers-reduced-motion` and privacy (no request leaves the origin).
- Keyboard E2E (desktop): enter story, Ctrl + Enter, open a finding, jump to its location; chip filter with Space; tooltip on focus with Escape; visible 2 px petrol focus.

### Fixed
- WCAG 2.5.3 Label in Name: the „Sprache“ / „Language“ chip was announced as „Sprachkriterien“ / „Language criteria“, which does not contain the visible label. The accessible name is now „Sprache – Sprachkriterien“ / „Language – Language criteria“ (found by axe `label-content-name-mismatch`).

### Changed
- `overrides` pins `playwright-core` to 1.63.0 so that `@axe-core/playwright` uses the same copy as `@playwright/test` (matches the pre-installed Chromium; no new dependency).

## [0.4.0] – 2026-12-07

Stories: [#4 Page /lintmystory](https://github.com/sh4rkfx/MyStoryLinter/issues/4) and [#5 Collapsing, tooltips, language switch, improved version, principles](https://github.com/sh4rkfx/MyStoryLinter/issues/5) – built together, released as one version.

### Added
- Page `/lintmystory` (client component, static export): two columns on desktop, stacked on mobile; starts empty.
- Story field with marking overlay (finding solid terracotta, question dotted petrol, active location thicker with background); criteria field with numbered stripes, rule lines and zebra background without layout effect.
- „Prüfen“ button (disabled for an empty story), Ctrl/⌘ + Enter, no live check, counter; pasting a block splits it with undo.
- Result: empty/ready state with ten „nicht prüfbar“ chips, summary in words (`aria-live`), lead sentence, chips with distinct shapes that filter, finding cards (collapsed when > 3), jump to location, stale banner with „Erneut prüfen“, non-story block with „Trotzdem als Story prüfen“, SPIDR panel.
- Collapsible input/result, ⓘ tooltips (hover, focus, tap, Escape, hoverable), language switch Auto · DE · EN, improved version with before/after and copy, „Die Prinzipien“ with 12 cards.
- All UI texts from the prototype in `src/components/lintmystory/i18n/`; IBM Plex Sans, Sans Condensed and Mono self-hosted via `next/font/local`.
- `localStorage` behind `REMEMBER_INPUT` (default off, key `lintmystory:v1`).

## [0.3.0] – 2026-12-07

Story: [#3 SPIDR, implicit criteria, improved version, block split, ticket detection](https://github.com/sh4rkfx/MyStoryLinter/issues/3)

### Added
- SPIDR split suggestions (Spike, Paths, Interfaces, Data, Rules) with signals and slices from the own story – only when the story is „too big“.
- Implicit acceptance criteria from formats, channels, work steps, speed, usability, correctness and rule words and free wants; nothing already covered by an observable criterion.
- Improved version with safe rewrites only, placeholders in square brackets and the original benefit keyword; plain text for copying.
- Tests for SPIDR, implicit criteria, improved version, `splitBlock()` and ticket detection; the differential test now compares the complete result with the prototype.

## [0.2.0] – 2026-12-07

Story: [#2 All check rules + golden tests](https://github.com/sh4rkfx/MyStoryLinter/issues/2)

### Added
- `analyze(story, criteria, opts?)` with all check rules, one file per rule in `src/lib/lintmystory/rules/`: story template, INVEST I/N/V/E/S/T, ISO 29148 (singular, appropriate), language criteria incl. „Floskel ohne Aussage“, Given/When/Then.
- Sorting (findings before questions, then weight), stable ids, texts in the language of the story.
- Tests per rule with positive and negative examples in DE and EN, golden tests with the prototype presets, differential test against the prototype for the presets and an edge-case corpus.

### Changed (deliberate deviation from the prototype)
- D1: An unclear pronoun after a sentence end („… kann. Es soll …“) is now marked as „Es“; the prototype marked „. Es“ including the full stop.

## [0.1.0] – 2026-12-07

Story: [#1 Engine skeleton, types, word lists, language detection, parser](https://github.com/sh4rkfx/MyStoryLinter/issues/1)

### Added
- Next.js 16 project (App Router, TypeScript, static export) with Vitest, Testing Library, Playwright and axe.
- Engine module `src/lib/lintmystory/`: public types, all DE/EN word lists and finding texts taken verbatim from the prototype.
- Unicode-aware word boundaries, language detection (`detectLang`), story parser for the template and free phrasings (`parseStory`), German verb forms (`verb3sg`), benefit formulas, criteria parser (`parseCriteria`).
- Prototype as binding reference in `docs/reference/` and a test oracle that runs its engine code.
