/* Test oracle: runs the engine code of the prototype (docs/reference/lintmystory-prototyp-referenz.html)
   so that the TypeScript port can be compared against it. Test-only – never shipped. */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const HTML = readFileSync(resolve(__dirname, "../../../../docs/reference/lintmystory-prototyp-referenz.html"), "utf8");

function slice(from: string, to: string): string {
  const a = HTML.indexOf(from);
  const b = HTML.indexOf(to, a);
  if (a < 0 || b < 0) throw new Error("Prototype marker not found: " + from + " / " + to);
  return HTML.slice(a, b);
}

/* eslint-disable @typescript-eslint/no-explicit-any */
export interface Oracle {
  analyze: (s: string, c: string, opts?: { force?: boolean }) => any;
  splitBlock: (t: string) => any;
  ticketType: (s: string, c: string) => any;
  verb3sg: (w: string, plural?: boolean) => string;
  detectLang: (t: string) => string;
  parseStory: (s: string) => any;
  parseCrit: (c: string) => any;
  W: Record<string, any>;
  PRESETS: Record<string, { story: string; crit: string }>;
}

/** Deliberate, documented deviations from the prototype, applied to the oracle so the comparison stays exact. */
export const DEVIATIONS: [string, string, string][] = [
  [
    "D1: pronoun span after a sentence end excluded „. “",
    "var lead = /^(\\s*(?:[-*•]\\s*)?|[.!?]\\s+)/u.exec(m.text)[0].length;",
    "var lead = /^([.!?]\\s+|\\s*(?:[-*•]\\s*)?)/u.exec(m.text)[0].length;",
  ],
  [
    "D2a: German goal message for a want without a verb",
    'clause: function (c) { return "Gegeben [Ausgangslage], wenn [Auslöser], dann ist nachweisbar, " + c + "."; },',
    'clause: function (c) { return "Gegeben [Ausgangslage], wenn [Auslöser], dann ist nachweisbar, " + c + "."; }, goal: function (w) { return "Gegeben [Ausgangslage], wenn [Auslöser], dann [beobachtbares Ergebnis] – Ziel: „" + w + "“."; },',
  ],
  [
    "D2b: German want without a verb → goal form, none when own criteria exist",
    "out.push({ text: L.imp.action(conj(lang, clean)), from: clean });",
    "{ if (lang === \"de\" && !isVerbDe(clean.split(/\\s+/).pop())) { if (!crit.length) out.push({ text: L.imp.goal(clean), from: clean }); } else out.push({ text: L.imp.action(conj(lang, clean)), from: clean }); }",
  ],
  [
    "D3: leading [tag], ticket key or list marker is masked before the story is checked",
    'var s = story || "", c = critText || "";',
    'var s = (function (t) { var m = /^(?:\\s*(?:\\[[^\\]\\n]{1,40}\\]|[A-Z][A-Z0-9]{1,9}-\\d+:?|#\\d+:?|[-*•])(?=\\s))+/u.exec(t); if (!m || !t.slice(m[0].length).trim()) return t; return m[0].replace(/[^\\n]/g, " ") + t.slice(m[0].length); })(story || ""), c = critText || "";',
  ],
];

const original = slice('var LB = "', "/* ===== UI-Hilfen");
const engine = DEVIATIONS.reduce((code, [name, from, to]) => {
  if (!code.includes(from)) throw new Error("Deviation not applicable: " + name);
  return code.replace(from, to);
}, original);
const presets = slice("var PRESETS = {", "var CHIP_KEYS");

export const oracle: Oracle = new Function(
  engine + "\n" + presets + "\nreturn { analyze, splitBlock, ticketType, verb3sg, detectLang, parseStory, parseCrit, W, PRESETS };",
)();

/** Prototype result in the shape of the TypeScript `Result` (p → principle, optional parts normalised). */
export function oracleAnalyze(s: string, c: string, opts?: { force?: boolean }): any {
  const r = oracle.analyze(s, c, opts);
  const findings = r.findings.map((x: any) => {
    const { p, ...rest } = x;
    return { ...rest, principle: p, spans: rest.spans.filter(Boolean) };
  });
  const out: any = { ...r, findings, spidr: r.spidr || [], implicit: r.implicit || [], improved: r.improved || null };
  if (!out.nonStory) delete out.nonStory;
  return out;
}

export const PRESETS = oracle.PRESETS;
