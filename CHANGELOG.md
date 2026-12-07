# Changelog

All notable changes to this project are documented here. The project follows [Semantic Versioning](https://semver.org/).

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
