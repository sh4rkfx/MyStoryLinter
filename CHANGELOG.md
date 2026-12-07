# Changelog

All notable changes to this project are documented here. The project follows [Semantic Versioning](https://semver.org/).

## [0.1.0] – 2026-12-07

Story: [#1 Engine skeleton, types, word lists, language detection, parser](https://github.com/sh4rkfx/MyStoryLinter/issues/1)

### Added
- Next.js 16 project (App Router, TypeScript, static export) with Vitest, Testing Library, Playwright and axe.
- Engine module `src/lib/lintmystory/`: public types, all DE/EN word lists and finding texts taken verbatim from the prototype.
- Unicode-aware word boundaries, language detection (`detectLang`), story parser for the template and free phrasings (`parseStory`), German verb forms (`verb3sg`), benefit formulas, criteria parser (`parseCriteria`).
- Prototype as binding reference in `docs/reference/` and a test oracle that runs its engine code.
