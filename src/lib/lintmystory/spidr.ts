/* SPIDR split suggestions (Mike Cohn): Spike, Paths, Interfaces, Data, Rules – with signals and slices from the own story. */
import type { Finding, Lang, ParsedStory, SpidrKey, SpidrTechnique } from "./types";
import { MSG } from "./messages";
import { W } from "./wordlists";
import { all, first, uniq, wre } from "./util";
import { oneFormat, steps, stripVague } from "./helpers";

const TECHNIQUES: [SpidrKey, string][] = [["S", "Spike"], ["P", "Paths"], ["I", "Interfaces"], ["D", "Data"], ["R", "Rules"]];

export function spidr(lang: Lang, s: string, c: string, p: ParsedStory, f: Finding[]): SpidrTechnique[] {
  const L = MSG[lang];
  const X = L.spidr;
  const q = L.q;
  const role = p.role ? p.role.text : L.ph.role;
  const want = p.want ? p.want.text : s.trim();
  const pre = X.pre(role, p.wantForm);
  const groups = p.wantForm === "plain" ? steps(lang, want) : [p.wantOut || want];
  const hits: Partial<Record<SpidrKey, { signal: string; slices: string[] }>> = {};

  const unc = f.filter((x) => x.rule === "unclear")[0];
  const spk = first(s + "\n" + c, wre(W.spike));
  if (unc || spk) {
    const w = unc ? unc.spans[0].text : spk!.text;
    hits.S = { signal: q(w) + " → Spike", slices: X.S.sl(w) };
  }
  const verbs = groups.map((g) => { const ws = stripVague(g).split(/\s+/); return lang === "en" ? ws[0] : ws[ws.length - 1]; });
  if (groups.length >= 2 || /(\soder\s|\sor\s)/iu.test(want)) {
    hits.P = { signal: q(verbs.join(" … ")) + " → Paths", slices: groups.map((g) => pre + g + X.end) };
  }
  const ch = uniq(all(want, wre(W.channels)).map((m) => m.text));
  if (ch.length) {
    hits.I = { signal: q(ch.join(", ")) + " → Interfaces", slices: ch.length > 1 ? X.I.many(ch[0], ch.slice(1).map(q).join(", ")) : X.I.one(ch[0]) };
  }
  const allF = uniq(all(s + "\n" + c, wre(W.formats)).map((m) => m.text));
  if (allF.length >= 2) {
    const base = groups.filter((g) => all(g, wre(W.formats)).length >= 2)[0] || want;
    const fm = all(base, wre(W.formats));
    let sl: string[] = [];
    if (fm.length >= 2) {
      fm.forEach((m) => { sl.push(pre + oneFormat(base, m.text) + X.end); });
      const rest = allF.filter((x) => fm.every((m) => m.text.toLowerCase() !== x.toLowerCase()));
      if (rest.length) sl.push(X.D.rest(rest.join(", ")));
    } else sl = allF.map((x) => X.D.only(x));
    hits.D = { signal: q(allF.join(", ")) + " → Data", slices: sl };
  }
  const rl = first(s + "\n" + c, wre(W.rules));
  if (rl) hits.R = { signal: q(rl.text) + " → Rules", slices: X.R.sl(rl.text) };

  return TECHNIQUES.map(([k, name]) => {
    const h = hits[k];
    return { k, name, idea: X[k].idea, example: X[k].ex, hit: !!h, signal: h ? h.signal : "", slices: h ? h.slices : [] };
  });
}
