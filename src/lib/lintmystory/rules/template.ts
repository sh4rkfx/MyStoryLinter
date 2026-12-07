/* Story template: role, want and benefit present; role not generic. */
import { W } from "../wordlists";
import { bareRole } from "../parse";
import { draft, type Draft, type RuleContext } from "./context";

export function template({ L, parsed: p, whole }: RuleContext): Draft[] {
  const out: Draft[] = [];
  const missing: string[] = [];
  if (!p.role) missing.push(L.parts.role);
  if (!p.want) missing.push(L.parts.want);
  if (!p.hasBenefitKw) missing.push(L.parts.benefit);
  if (missing.length) {
    out.push(draft({
      principle: "vorlage", rule: "tpl", spans: whole ? [whole] : [], title: L.tpl.t, weight: 10, why: L.tpl.w,
      suggestion: L.tpl.s(missing, L.story(p.role ? p.role.text : L.ph.role, p.wantOut || L.ph.want, L.ph.benefitShort, p.wantForm)),
    }));
  }
  if (p.role && W.generic.indexOf(bareRole(p.role.text).toLowerCase()) >= 0) {
    out.push(draft({ principle: "vorlage", rule: "role", spans: [p.role], title: L.role.t, weight: 6, why: L.role.w(p.role.text), suggestion: L.role.s }));
  }
  return out;
}
