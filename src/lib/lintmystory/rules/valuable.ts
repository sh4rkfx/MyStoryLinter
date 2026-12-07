/* INVEST V: benefit missing or empty → finding; otherwise always the question „Is the benefit real?“. */
import { isEmptyBenefit } from "../parse";
import { draft, type Draft, type RuleContext } from "./context";

export function valuable({ L, parsed: p }: RuleContext): Draft[] {
  if (!p.hasBenefitKw) return [draft({ principle: "V", rule: "vmiss", title: L.vmiss.t, weight: 8, why: L.vmiss.w, suggestion: L.vmiss.s })];
  if (!p.benefit || isEmptyBenefit(p.benefit.text)) {
    return [draft({ principle: "V", rule: "vempty", spans: p.benefit ? [p.benefit] : [], title: L.vempty.t, weight: 8, why: L.vempty.w(p.benefit && p.benefit.text), suggestion: L.vempty.s })];
  }
  return [draft({ principle: "V", rule: "vq", kind: "frage", spans: [p.benefit], title: L.vq.t, weight: 1, why: L.vq.w, suggestion: L.vq.s(p.benefit.text) })];
}
