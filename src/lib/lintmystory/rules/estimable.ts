/* INVEST E: open points („noch zu klären“, „TBD“, question marks) → finding, once per field. */
import { W } from "../wordlists";
import { first, wre } from "../util";
import type { Field } from "../types";
import { draft, type Draft, type RuleContext } from "./context";

export function estimable({ L, story, criteria }: RuleContext): Draft[] {
  const unRe = new RegExp(wre(W.unclear).source + "|\\?", "giu");
  const out: Draft[] = [];
  ([["story", story], ["criteria", criteria]] as [Field, string][]).forEach(([field, text]) => {
    const m = first(text, unRe);
    if (m) out.push(draft({ principle: "E", rule: "unclear", field, spans: [m], title: L.unclear.t, weight: 7, why: L.unclear.w, suggestion: L.unclear.s(m.text) }));
  });
  return out;
}
