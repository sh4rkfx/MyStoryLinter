/* D13 (#29), QUS „unique“ applied to criteria: a criterion equal to an earlier one (ignoring case, whitespace, list
   markers and closing punctuation). Not in the prototype. */
import { draft, type Draft, type RuleContext } from "./context";

const norm = (t: string) => t.toLowerCase().replace(/\s+/gu, " ").replace(/[\s.;,!?:]+$/u, "").trim();

export function dupcrit({ L, crit }: RuleContext): Draft[] {
  const seen = new Set<string>();
  const out: Draft[] = [];
  crit.forEach((c) => {
    const k = norm(c.text);
    if (seen.has(k)) out.push(draft({ principle: "T", rule: "dupcrit", field: "criteria", spans: [c], title: L.dupcrit.t, weight: 4, why: L.dupcrit.w, suggestion: L.dupcrit.s(c.text) }));
    seen.add(k);
  });
  return out;
}
