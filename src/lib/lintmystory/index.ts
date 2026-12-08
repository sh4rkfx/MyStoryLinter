/* LintMyStory engine: rule-based, deterministic, no I/O. Same input, same result. */
import type { AnalyzeOptions, Finding, Result } from "./types";
import { detectLang } from "./lang";
import { MSG } from "./messages";
import { maskPrefix, parseCriteria, parseStory, ticketType } from "./parse";
import { trimSpan } from "./util";
import type { Draft, RuleContext } from "./rules/context";
import { template } from "./rules/template";
import { minimal } from "./rules/minimal";
import { valuable } from "./rules/valuable";
import { independent } from "./rules/independent";
import { negotiable } from "./rules/negotiable";
import { estimable } from "./rules/estimable";
import { small } from "./rules/small";
import { twice } from "./rules/twice";
import { testable } from "./rules/testable";
import { dupcrit } from "./rules/dupcrit";
import { gwd, gwdOrder, gwdWhen } from "./rules/gwd";
import { iso } from "./rules/iso";
import { language } from "./rules/language";
import { spidr } from "./spidr";
import { implicit } from "./implicit";
import { improve } from "./improve";

/** Hints before questions, then descending weight; stable for equal keys. */
export function sortFindings(f: Finding[]): Finding[] {
  return f.sort((a, b) => (a.kind === b.kind ? 0 : a.kind === "hinweis" ? -1 : 1) || b.weight - a.weight);
}

export function analyze(story: string, criteria: string, opts?: AnalyzeOptions): Result {
  const s = maskPrefix(story || "");
  const c = criteria || "";
  const res: Result = { findings: [], parsed: null, crit: [], hasStory: s.trim().length > 0, hasCrit: false, lang: "de", spidr: [], implicit: [], improved: null };
  if (!res.hasStory) return res;
  const lang = detectLang(s + "\n" + c);
  const L = MSG[lang];
  const p = parseStory(s);
  const crit = parseCriteria(c);
  res.lang = lang; res.parsed = p; res.crit = crit; res.hasCrit = crit.length > 0;
  if (!p.role && !p.want && !(opts && opts.force)) {
    const tt = ticketType(s, c);
    if (tt) { res.nonStory = tt; return res; }
  }
  const ctx: RuleContext = { story: s, criteria: c, lang, L, parsed: p, crit, whole: trimSpan(s, 0, s.length) };
  /* Order matters: ids carry the position and sorting is stable. */
  const drafts: Draft[] = [
    ...template(ctx), ...minimal(ctx), ...valuable(ctx), ...independent(ctx), ...negotiable(ctx), ...estimable(ctx), ...small(ctx), ...twice(ctx),
    ...testable(ctx), ...dupcrit(ctx), ...gwd(ctx), ...gwdOrder(ctx), ...gwdWhen(ctx), ...iso(ctx),
    ...language(L, s, "story"), ...language(L, c, "criteria"),
  ];
  const f: Finding[] = drafts.map((x, i) => ({ ...x, id: x.rule + "-" + x.field + "-" + (x.spans[0] ? x.spans[0].start : "x") + "-" + i }));
  res.findings = sortFindings(f);
  if (f.some((x) => x.rule === "big")) res.spidr = spidr(lang, s, c, p, f);
  res.implicit = implicit(lang, s, p, crit);
  res.improved = improve(lang, s, p, crit, f, res.implicit);
  return res;
}

export * from "./types";
export { detectLang } from "./lang";
export { parseStory, parseCriteria, splitBlock, ticketType, verb3sg } from "./parse";
export { MSG } from "./messages";
export { SOURCES, CODES } from "./sources";
