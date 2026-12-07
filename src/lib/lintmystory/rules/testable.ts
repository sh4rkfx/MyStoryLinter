/* INVEST T: no criteria; criteria without an observable result. */
import { observable } from "../helpers";
import { draft, type Draft, type RuleContext } from "./context";

export function testable({ L, crit }: RuleContext): Draft[] {
  if (!crit.length) return [draft({ principle: "T", rule: "nocrit", field: "criteria", title: L.nocrit.t, weight: 9, why: L.nocrit.w, suggestion: L.nocrit.s })];
  const notObs = crit.filter((k) => !observable(k.text));
  if (!notObs.length) return [];
  return [draft({ principle: "T", rule: "obs", field: "criteria", spans: notObs, title: L.obs.t, weight: 9, why: L.obs.w(notObs.length, crit.length), suggestion: L.obs.s(notObs[0].text) })];
}
