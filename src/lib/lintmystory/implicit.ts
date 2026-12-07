/* Implicit acceptance criteria: what the story promises but no observable criterion covers. Ported from the prototype. */
import type { ImplicitCriterion, Lang, ParsedStory, Span } from "./types";
import { MSG } from "./messages";
import { W } from "./wordlists";
import { all, uniq, wre } from "./util";
import { conj, isVerbDe, observable, oneFormat, steps, stripVague } from "./helpers";

const EASE = /intuitiv|einfach|leicht|freundlich|easy|easily|simple|intuitive|friendly/;

export function implicit(lang: Lang, s: string, p: ParsedStory, crit: Span[]): ImplicitCriterion[] {
  if (!p.want) return [];
  const L = MSG[lang];
  const out: ImplicitCriterion[] = [];
  const obsCrit = crit.filter((k) => observable(k.text)).map((k) => k.text.toLowerCase());
  const covered = (w: string) => obsCrit.some((t) => t.indexOf(w.toLowerCase()) >= 0);
  const wantT = p.want.text;
  let doneCorrect = false;
  if (p.wantForm !== "plain" && !obsCrit.length) {
    out.push({ text: L.imp.clause(lang === "en" ? (p.clause || p.wantOut || "") : (p.wantOut || "")), from: wantT });
  }
  all(wantT, wre(W.correct)).forEach((v) => {
    if (!doneCorrect) { doneCorrect = true; out.push({ text: L.imp.correct(), from: v.text }); }
  });
  const hasTime = obsCrit.some((t) => /\d/.test(t) && /(sekunde|second|minute|ms\b)/i.test(t));
  (p.wantForm === "plain" ? steps(lang, wantT) : []).forEach((g) => {
    const fm = uniq(all(g, wre(W.formats)).map((m) => m.text));
    const ch = all(g, wre(W.channels))[0];
    const clean = stripVague(g);
    if (fm.length) {
      fm.forEach((x) => { if (!covered(x)) out.push({ text: L.imp.fmt(conj(lang, oneFormat(clean, x)), x), from: x }); });
    } else if (ch && !covered(ch.text)) {
      const isMail = W.mail.indexOf(ch.text.toLowerCase()) >= 0;
      out.push({ text: isMail ? L.imp.mail(conj(lang, clean)) : L.imp.chan(conj(lang, clean), ch.text), from: ch.text });
    } else if (!fm.length && !ch && !covered((clean.split(/\s+/).pop() || "").slice(0, 5))) {
      // D2 (#14): a German want without a verb („einen roten Button“) cannot follow „wenn ich“ – name it as the goal,
      // and only when no own criteria exist (those are already rewritten as Given/When/Then templates).
      if (lang === "de" && !isVerbDe(clean.split(/\s+/).pop())) { if (!crit.length) out.push({ text: L.imp.goal(clean), from: clean }); }
      else out.push({ text: L.imp.action(conj(lang, clean)), from: clean });
    }
    all(g, wre(W.vague)).forEach((v) => {
      const lw = v.text.toLowerCase();
      if (W.speed.indexOf(lw) >= 0) { if (!hasTime) out.push({ text: L.imp.speed(conj(lang, clean)), from: v.text }); }
      else if (EASE.test(lw)) out.push({ text: L.imp.ease(clean), from: v.text });
    });
  });
  all(s, wre(W.rules)).forEach((r) => {
    const ph = s.slice(r.start).split(/[,.;]/)[0].trim();
    if (!covered(r.text)) out.push({ text: L.imp.rule(ph), from: r.text });
  });
  return out;
}
