/* Given/When/Then: every criterion names starting point, trigger and result. */
import { isGwd } from "../helpers";
import { draft, type Draft, type RuleContext } from "./context";

export function gwd({ L, crit }: RuleContext): Draft[] {
  if (!crit.length) return [];
  const notG = crit.filter((k) => !isGwd(k.text));
  if (!notG.length) return [];
  return [draft({ principle: "gwd", rule: "gwd", field: "criteria", spans: notG, title: L.gwd.t, weight: 6, why: L.gwd.w(notG.length, crit.length), suggestion: L.gwd.s })];
}

/* D14 (#31): keywords as whole words; gherkin-lint checks the logical order Given → When → Then. Not in the prototype. */
const KW = (w: string) => new RegExp("(?<![\\p{L}])(?:" + w + ")(?![\\p{L}])", "iu");
const GIVEN = KW("gegeben|angenommen|given");
const WHEN = KW("wenn|sobald|when");
const THEN = KW("dann|then");

export function gwdOrder({ L, crit }: RuleContext): Draft[] {
  return crit
    .filter((k) => {
      const g = GIVEN.exec(k.text), w = WHEN.exec(k.text), t = THEN.exec(k.text);
      return g && w && t && !(g.index < w.index && w.index < t.index);
    })
    .map((k) => draft({ principle: "gwd", rule: "gwdorder", field: "criteria", spans: [k], title: L.gwdorder.t, weight: 5, why: L.gwdorder.w, suggestion: L.gwdorder.s }));
}
