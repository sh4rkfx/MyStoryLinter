/* D11 (#27), QUS „atomic“: a second want formula means a second story in the same text. Not in the prototype.
   After the benefit keyword a formula only counts in a new sentence („damit …, und so kann ich …“ is one story). */
import { W } from "../wordlists";
import { all, wre } from "../util";
import { firstBenefit } from "../parse";
import { draft, type Draft, type RuleContext } from "./context";

export function twice({ L, story: s }: RuleContext): Draft[] {
  const bm = firstBenefit(s);
  const wants = all(s, wre(W.want)).filter((m) => !bm || m.start < bm.start || /[.!?\n]/u.test(s.slice(bm.end, m.start)));
  if (wants.length < 2) return [];
  const sp = wants[1];
  return [draft({ principle: "S", rule: "twice", spans: [sp], title: L.twice.t, weight: 9, why: L.twice.w, suggestion: L.twice.s(sp.text) })];
}
