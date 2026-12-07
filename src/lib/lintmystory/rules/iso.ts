/* ISO/IEC/IEEE 29148: singular (≥ 2 conjunctions per criterion) and appropriate (no implementation details). */
import { W } from "../wordlists";
import { all, wre } from "../util";
import { draft, type Draft, type RuleContext } from "./context";

export function iso({ L, crit }: RuleContext): Draft[] {
  const out: Draft[] = [];
  crit.forEach((k) => {
    const cj = all(k.text, wre(W.singConj));
    if (cj.length >= 2) {
      out.push(draft({ principle: "iso", rule: "sing", field: "criteria", spans: [k], title: L.sing.t, weight: 5, why: L.sing.w, suggestion: L.sing.s(cj.map((x) => L.q(x.text)).join(", ")) }));
    }
    all(k.text, wre(W.ui.concat(W.impl))).forEach((m) => {
      out.push(draft({ principle: "iso", rule: "impl", field: "criteria", spans: [{ start: k.start + m.start, end: k.start + m.end, text: m.text }], title: L.impl.t, weight: 5, why: L.impl.w(m.text), suggestion: L.impl.s(m.text) }));
    });
  });
  return out;
}
