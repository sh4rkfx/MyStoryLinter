/* Given/When/Then: every criterion names starting point, trigger and result. */
import { isGwd } from "../helpers";
import { draft, type Draft, type RuleContext } from "./context";

export function gwd({ L, crit }: RuleContext): Draft[] {
  if (!crit.length) return [];
  const notG = crit.filter((k) => !isGwd(k.text));
  if (!notG.length) return [];
  return [draft({ principle: "gwd", rule: "gwd", field: "criteria", spans: notG, title: L.gwd.t, weight: 6, why: L.gwd.w(notG.length, crit.length), suggestion: L.gwd.s })];
}
