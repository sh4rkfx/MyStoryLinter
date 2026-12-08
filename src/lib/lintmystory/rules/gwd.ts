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

/* D15 (#32): more than one trigger after the starting point → question; some teams write several on purpose. */
const TRIGGERS = /(?<![\p{L}])(?:wenn|sobald|when)(?![\p{L}])(?!\s+(?:möglich|nötig|erforderlich)(?![\p{L}]))/giu;

export function gwdWhen({ L, crit }: RuleContext): Draft[] {
  const out: Draft[] = [];
  crit.forEach((k) => {
    const g = GIVEN.exec(k.text);
    const from = g ? g.index + g[0].length : 0;
    const ts = [...k.text.matchAll(TRIGGERS)].filter((m) => m.index! >= from);
    if (ts.length < 2) return;
    const m = ts[1];
    const sp = { start: k.start + m.index!, end: k.start + m.index! + m[0].length, text: m[0] };
    out.push(draft({ principle: "gwd", rule: "gwdwhen", kind: "frage", field: "criteria", spans: [sp], title: L.gwdwhen.t, weight: 2, why: L.gwdwhen.w, suggestion: L.gwdwhen.s }));
  });
  return out;
}
