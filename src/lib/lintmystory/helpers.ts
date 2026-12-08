/* Shared text helpers for rules, implicit criteria, SPIDR and the improved version. Ported from the prototype. */
import type { Lang } from "./types";
import { W } from "./wordlists";
import { all, wre } from "./util";

export function isVerbDe(w: string | undefined): boolean {
  return !!w && w.length > 3 && /^[a-zäöüß]/.test(w) && /(en|ern|eln)$/.test(w);
}

/** Does the criterion describe something that can be seen or measured? */
export function observable(t: string): boolean {
  const obs = /(\d|angezeigt|zeigt|erscheint|enthält|enthalten|erhält|erhalte|erhalten|sehe|sieht|liegt|gespeichert|versendet|gesendet|heruntergeladen|meldet|sichtbar|displays|shows|shown|contains|receive|receives|sees|saved|sent|appears|available|downloaded|returns)/iu;
  const vague = /(funktioniert|klappt|läuft|works|intuitiv|benutzerfreundlich)/iu;
  return obs.test(t) && !vague.test(t);
}

/** Has the criterion all three parts Given/When/Then? */
export function isGwd(t: string): boolean {
  return /(gegeben|angenommen|given)/iu.test(t) && /(wenn|sobald|when)/iu.test(t) && /(dann|then)/iu.test(t);
}

/** Work steps in the want. DE: infinitive at the end of a part; EN: new clause with several words. */
export function steps(lang: Lang, want: string): string[] {
  const parts = want.split(/\s+(?:und|and)\s+/u);
  const groups: string[] = [];
  let cur: string[] = [];
  if (lang === "en") {
    parts.forEach((p) => {
      if (groups.length && p.trim().split(/\s+/).length < 2) groups[groups.length - 1] += " and " + p;
      else groups.push(p);
    });
    return groups;
  }
  parts.forEach((p) => {
    cur.push(p);
    if (isVerbDe(p.trim().split(/\s+/).pop())) { groups.push(cur.join(" und ")); cur = []; }
  });
  if (cur.length) {
    if (groups.length) groups[groups.length - 1] += " und " + cur.join(" und ");
    else groups.push(cur.join(" und "));
  }
  const obj = /^[A-ZÄÖÜ]/.test(want) ? want.split(/\s+/)[0] : "";
  return groups.map((g) => (obj && g.indexOf(obj) < 0 ? obj + " " + g : g));
}

export function stripVague(t: string): string {
  return t.replace(wre(W.vague), "").replace(/\s{2,}/g, " ").trim();
}

/** Turn a German infinitive step into first person („exportieren“ → „exportiere“). */
export function conj(lang: Lang, step: string): string {
  if (lang === "en") return step;
  const w = step.split(/\s+/);
  const last = w[w.length - 1];
  if (isVerbDe(last)) w[w.length - 1] = last.slice(0, -1);
  return w.join(" ");
}

/** Replace a list of formats („als PDF und Excel“) by a single format. */
export function oneFormat(g: string, f: string): string {
  const fm = all(g, wre(W.formats));
  if (fm.length < 2) return g;
  return g.slice(0, fm[0].start) + f + g.slice(fm[fm.length - 1].end);
}

/* D7/D8: clauses end at , ; : . ! ? a line break, „dann“ or „then“. */
const CLAUSE_END = /[,;:.!?\n]|(?<![\p{L}])(?:dann|then)(?![\p{L}])/giu;
const CONDITION = /(?<![\p{L}])(?:wenn|falls|sobald|sofern|solange|gegeben|angenommen|if|when|whenever|once|as long as|given|unless)(?![\p{L}])/iu;

/** The clause around [start, end) as a range of `text`. */
export function clauseAt(text: string, start: number, end: number): { start: number; end: number } {
  let a = 0, b = text.length;
  for (const m of text.matchAll(CLAUSE_END)) {
    const i = m.index!;
    if (i + m[0].length <= start) a = i + m[0].length;
    else if (i >= end) { b = i; break; }
  }
  return { start: a, end: b };
}

/** Does a condition word („wenn“, „gegeben“, „if“, „given“ …) stand in the same clause before `start`? */
export function inCondition(text: string, start: number, end: number): boolean {
  const c = clauseAt(text, start, end);
  return CONDITION.test(text.slice(c.start, start));
}

/** Does a number stand in the same clause? */
export function numberInClause(text: string, start: number, end: number): boolean {
  const c = clauseAt(text, start, end);
  return /\d/.test(text.slice(c.start, c.end));
}
