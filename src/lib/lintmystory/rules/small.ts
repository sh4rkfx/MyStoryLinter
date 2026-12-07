/* INVEST S: ≥ 2× and/or in the want, ≥ 2 formats, ≥ 2 channels, several roles, > 8 criteria. */
import { W } from "../wordlists";
import { all, uniq, wre } from "../util";
import { draft, type Draft, type RuleContext } from "./context";

export function small({ L, story: s, parsed: p, crit, whole }: RuleContext): Draft[] {
  const reasons: string[] = [];
  const wantT = p.want ? p.want.text : s;
  const nConj = all(wantT, new RegExp(wre(W.conj).source + "|/|&", "giu")).length;
  const fmts = uniq(all(s, wre(W.formats)).map((m) => m.text));
  const chans = uniq(all(s, wre(W.channels)).map((m) => m.text));
  if (nConj >= 2) reasons.push(L.big.conj(nConj));
  if (fmts.length >= 2) reasons.push(L.big.fmts(fmts.length, fmts.join(", ")));
  if (chans.length >= 2) reasons.push(L.big.chans(chans.length, chans.join(", ")));
  if (p.role && /(\sund\s|\soder\s|\/|\sand\s|\sor\s)/iu.test(p.role.text)) reasons.push(L.big.roles);
  if (crit.length > 8) reasons.push(L.big.crits(crit.length));
  if (!reasons.length) return [];
  const span = p.want || whole;
  return [draft({ principle: "S", rule: "big", spans: span ? [span] : [], title: L.big.t, weight: 9.5, why: L.big.w, suggestion: L.big.s(reasons) })];
}
