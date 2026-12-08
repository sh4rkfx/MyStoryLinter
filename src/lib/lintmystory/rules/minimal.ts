/* D10 (#26), QUS „minimal“: brackets, notes after „;“ and asides after a spaced dash in the story. Not in the prototype.
   Lucassen et al. (REJ 2016): frequent in practice; 70 % of AQUSA's minimal findings were relevant. */
import type { Span } from "../types";
import { trimSpan } from "../util";
import { draft, type Draft, type RuleContext } from "./context";

/** End of the sentence (or text) from position `a`. */
function sentenceEnd(s: string, a: number): number {
  const m = /[.!?\n]/u.exec(s.slice(a));
  return m ? a + m.index : s.length;
}

export function additions(s: string): Span[] {
  const out: Span[] = [];
  for (const m of s.matchAll(/(?<=^|\s)\([^()\n]+\)/gu)) out.push({ start: m.index!, end: m.index! + m[0].length, text: m[0] });
  for (const m of s.matchAll(/;/gu)) {
    const t = trimSpan(s, m.index! + 1, sentenceEnd(s, m.index! + 1));
    if (t) out.push(t);
  }
  const dashes = [...s.matchAll(/\s[–—-]\s/gu)];
  for (let i = 0; i < dashes.length; i++) {
    const a = dashes[i].index! + dashes[i][0].length;
    const end = sentenceEnd(s, a);
    const close = dashes[i + 1] && dashes[i + 1].index! < end ? dashes[i + 1].index! : -1;
    const t = trimSpan(s, a, close >= 0 ? close : end);
    if (t) out.push(t);
    if (close >= 0) i++;
  }
  return out.sort((x, y) => x.start - y.start);
}

export function minimal({ L, story }: RuleContext): Draft[] {
  return additions(story).map((sp) =>
    draft({ principle: "vorlage", rule: "minimal", spans: [sp], title: L.minimal.t, weight: 4, why: L.minimal.w, suggestion: L.minimal.s(sp.text) }),
  );
}
