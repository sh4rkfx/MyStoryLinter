/* INVEST S: ≥ 2× and/or in the want (D4: at least one joins activities), ≥ 2 formats, ≥ 2 channels, several roles,
 * > 8 criteria. */
import type { Lang } from "../types";
import { W } from "../wordlists";
import { all, uniq, wre } from "../util";
import { isVerbDe } from "../helpers";
import { draft, type Draft, type RuleContext } from "./context";

const EN_NOT_ACTION = new Set(["a", "an", "the", "my", "our", "your", "their", "his", "her", "its", "all", "some", "any", "each", "every", "this", "that", "these", "those"]);
const lastWord = (t: string) => t.trim().split(/\s+/).pop() || "";

/** Does the part start (EN) or end (DE) like an activity? Word lists only, no POS tagger. */
function isAction(lang: Lang, part: string): boolean {
  if (lang === "de") return isVerbDe(lastWord(part));
  const ws = part.trim().split(/\s+/).filter(Boolean);
  const w0 = (ws[0] || "").toLowerCase();
  return ws.length >= 2 && !EN_NOT_ACTION.has(w0) && !/^\d/.test(w0) && W.formats.indexOf(w0) < 0 && W.channels.indexOf(w0) < 0;
}

/**
 * D4 (#18): count „und/oder“, „/“ and „&“ in the want. „/“ and „&“ inside a word (R&D, FAQ/Hilfe) only count between
 * two German activities (never in English); a conjunction is an activity join when the parts on both sides are
 * activities (DE: infinitive at the end) or, in English, when a new clause of two or more words follows. AQUSA's atomic rule
 * had 51 % precision and improved by requiring a verb on both sides (Lucassen et al., REJ 2016).
 */
export function conjunctions(lang: Lang, want: string): { count: number; actions: number } {
  const ms = all(want, new RegExp(wre(W.conj).source + "|/|&", "giu"));
  let count = 0, actions = 0;
  ms.forEach((m, i) => {
    const left = want.slice(i ? ms[i - 1].end : 0, m.start);
    const right = want.slice(m.end, i + 1 < ms.length ? ms[i + 1].start : want.length);
    const inWord = /^[/&]$/.test(m.text) && /[\p{L}\d]$/u.test(left) && /^[\p{L}\d]/u.test(right);
    // EN has no verb list: inside a word (R&D, km/h) the separator joins tokens, never a new clause.
    const action = lang === "de" ? isAction(lang, left) && isAction(lang, right) : !inWord && isAction(lang, right);
    if (inWord && !action) return;
    count++;
    if (action) actions++;
  });
  return { count, actions };
}

export function small({ L, lang, story: s, parsed: p, crit, whole }: RuleContext): Draft[] {
  const reasons: string[] = [];
  const wantT = p.want ? p.want.text : s;
  const cj = conjunctions(lang, wantT);
  const fmts = uniq(all(s, wre(W.formats)).map((m) => m.text));
  const chans = uniq(all(s, wre(W.channels)).map((m) => m.text));
  if (cj.count >= 2 && cj.actions >= 1) reasons.push(L.big.conj(cj.count));
  if (fmts.length >= 2) reasons.push(L.big.fmts(fmts.length, fmts.join(", ")));
  if (chans.length >= 2) reasons.push(L.big.chans(chans.length, chans.join(", ")));
  if (p.role && /(\sund\s|\soder\s|\/|\sand\s|\sor\s)/iu.test(p.role.text)) reasons.push(L.big.roles);
  if (crit.length > 8) reasons.push(L.big.crits(crit.length));
  const span = p.want || whole;
  if (!reasons.length) {
    if (cj.count < 2) return [];
    return [draft({ principle: "S", rule: "multi", kind: "frage", spans: span ? [span] : [], title: L.multi.t, weight: 3, why: L.multi.w(cj.count), suggestion: L.multi.s })];
  }
  return [draft({ principle: "S", rule: "big", spans: span ? [span] : [], title: L.big.t, weight: 9.5, why: L.big.w, suggestion: L.big.s(reasons) })];
}
