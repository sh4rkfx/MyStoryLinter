/* INVEST I: references to other stories („nach Story 12“, „wie oben“, „#123“) → question, once per field. */
import { W } from "../wordlists";
import { first, wre } from "../util";
import type { Field } from "../types";
import { draft, type Draft, type RuleContext } from "./context";

/**
 * D12 (#28): a Jira key or a number of ≥ 4 digits after a reference word („siehe 98059“, „see PROJ-123“). Numbers with
 * a unit or percent are quantities, not tickets.
 */
const TICKET_REF = "(?<![\\p{L}])(?:siehe|vgl\\.|wie in|wie bei|see|cf\\.|as in)\\s+(?:[A-Z][A-Z0-9]{1,9}-\\d+|\\d{4,}(?!\\d|[.,]\\d)(?!\\s*(?:%|€|\\$|mb|gb|kb|ms|sekunden?|minuten?|stunden?|tagen?|zeilen|einträge|seconds?|minutes?|hours?|days?|rows|entries)(?![\\p{L}])))";

export function independent({ L, story, criteria }: RuleContext): Draft[] {
  const refRe = new RegExp(wre(W.refs).source + "|(?:story|ticket|issue)\\s*#?\\d+|#\\d+|" + TICKET_REF, "giu");
  const out: Draft[] = [];
  ([["story", story], ["criteria", criteria]] as [Field, string][]).forEach(([field, text]) => {
    const m = first(text, refRe);
    if (m) out.push(draft({ principle: "I", rule: "ref", kind: "frage", field, spans: [m], title: L.ref.t, weight: 2, why: L.ref.w, suggestion: L.ref.s(m.text) }));
  });
  return out;
}
