/* Language criteria (requirements smells): vague words, superlatives, comparisons without reference, loopholes,
   open ends, negations, buzzwords, incomplete references, unclear pronouns at the start of a sentence. */
import { W } from "../wordlists";
import { all, wre } from "../util";
import { inCondition, numberInClause } from "../helpers";
import type { Field, Kind, SmellRule } from "../types";
import type { Messages } from "../messages/types";
import { draft, type Draft } from "./context";

/* D9 (#24): „Es gibt“, „Es geht um“, „Es handelt sich“, „Es ist/soll … möglich/wichtig …“ */
const EXPLETIVE = /^es\s+(?:gibt|geht\s+um|handelt\s+sich|(?:ist|sind|soll|sollte|muss|müsste|kann|könnte|wird|wäre)(?![\p{L}])[^.!?\n]*(?<![\p{L}])(?:möglich|nötig|notwendig|erforderlich|wichtig)(?![\p{L}]))/iu;

/** Nouns (capitalised words that do not start the sentence) in the sentence before position `at`. */
function nounsBefore(text: string, at: number): number {
  const prev = text.slice(0, at).replace(/[\s.!?]+$/u, "");
  const sentence = prev.slice(Math.max(prev.lastIndexOf("."), prev.lastIndexOf("!"), prev.lastIndexOf("?"), prev.lastIndexOf("\n")) + 1);
  const words = sentence.match(/[\p{L}\p{N}][\p{L}\p{N}-]*/gu) || [];
  return words.slice(1).filter((w) => /^\p{Lu}/u.test(w)).length;
}

const EASE = /intuitiv|einfach|leicht|freundlich|easy|easily|simple|intuitive|friendly/;

export function language(L: Messages, text: string, field: Field): Draft[] {
  const out: Draft[] = [];
  const add = (list: readonly string[], rule: Exclude<SmellRule, "pron">, sug: (w: string) => string, weight = 3, kind: Kind = "hinweis") => {
    all(text, wre(list)).forEach((m) => {
      if (rule === "comp" && /\s(als|than)\s/iu.test(text.slice(m.end, m.end + 30))) return;
      /* D7 (#22): a comparison with a number in its clause, or inside a condition, has its reference (Femmer et al. 2017). */
      if (rule === "comp" && (numberInClause(text, m.start, m.end) || inCondition(text, m.start, m.end))) return;
      /* D8 (#23): a precondition or trigger may be negative; only the result should be positive (Smella: 33 % relevant). */
      if (rule === "neg" && inCondition(text, m.start, m.end)) return;
      out.push(draft({ principle: "sprache", rule, kind, field, spans: [m], title: L[rule].t, weight, why: L[rule].w, suggestion: sug(m.text) }));
    });
  };
  add(W.vague, "vague", (w) => {
    const lw = w.toLowerCase();
    if (W.speed.indexOf(lw) >= 0) return L.vague.speed(w);
    if (W.correct.indexOf(lw) >= 0) return L.vague.correct(w);
    if (EASE.test(lw)) return L.vague.ease(w);
    if (/flexib/.test(lw)) return L.vague.flex(w);
    return L.vague.other(w);
  }, 3.2);
  /* D6 (#21): Smella confirmed only 49 % of superlative findings (Femmer et al. 2017) – ask instead. */
  add(W.superl, "superl", L.superl.s, 3, "frage");
  add(W.comp, "comp", L.comp.s, 3.1);
  add(W.loop, "loop", L.loop.s, 3.3);
  add(W.open, "open", L.open.s, 3.3);
  add(W.neg, "neg", L.neg.s, 2.5);
  add(W.buzz, "buzz", L.buzz.s, 3.15);
  add(W.incref, "incref", L.incref.s, 3.4);
  all(text, /(^\s*(?:[-*•]\s*)?|[.!?]\s+)(es|dies|it|this)(?![\p{L}\p{N}])/gimu).forEach((m) => {
    /* Deviation D1 from the prototype: sentence end first, otherwise the empty first alternative wins and
       the span would include „. “ (prototype marks „. Es“ instead of „Es“). */
    const lead = /^([.!?]\s+|\s*(?:[-*•]\s*)?)/u.exec(m.text)![0].length;
    const sp = { start: m.start + lead, end: m.end, text: m.text.slice(lead) };
    let kind: Kind = "hinweis";
    if (/^(es|dies)$/iu.test(sp.text)) {
      /* D9 (#24): German expletive „es“ is no pronoun; otherwise a finding only with ≥ 2 candidate nouns before. */
      if (EXPLETIVE.test(text.slice(sp.start).split(/[.!?\n]/u)[0])) return;
      if (nounsBefore(text, m.start) < 2) kind = "frage";
    }
    out.push(draft({ principle: "sprache", rule: "pron", kind, field, spans: [sp], title: kind === "frage" ? L.pron.tq : L.pron.t, weight: 3, why: L.pron.w(sp.text), suggestion: L.pron.s(sp.text) }));
  });
  return out;
}
