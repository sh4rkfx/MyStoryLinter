/* INVEST I: references to other stories („nach Story 12“, „wie oben“, „#123“) → question, once per field. */
import { W } from "../wordlists";
import { first, wre } from "../util";
import type { Field } from "../types";
import { draft, type Draft, type RuleContext } from "./context";

export function independent({ L, story, criteria }: RuleContext): Draft[] {
  const refRe = new RegExp(wre(W.refs).source + "|(?:story|ticket|issue)\\s*#?\\d+|#\\d+", "giu");
  const out: Draft[] = [];
  ([["story", story], ["criteria", criteria]] as [Field, string][]).forEach(([field, text]) => {
    const m = first(text, refRe);
    if (m) out.push(draft({ principle: "I", rule: "ref", kind: "frage", field, spans: [m], title: L.ref.t, weight: 2, why: L.ref.w, suggestion: L.ref.s(m.text) }));
  });
  return out;
}
