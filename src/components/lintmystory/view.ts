/* Pure view logic of the page: chip status, summary, lead sentence, card texts. Ported from the prototype (renderVals). */
import { CODES, MSG, PRINCIPLE_KEYS, SOURCES, type Finding, type Lang, type Principle, type Result } from "@/lib/lintmystory";
import { CHIPS, UI } from "./i18n";

export type ChipStatus = "ok" | "hin" | "fra" | "na";

export interface ChipView {
  key: Principle;
  label: string;
  name: string;
  status: ChipStatus;
  statusWord: string;
}

/** Status per principle: finding > question > not checkable > met. Without story or with a non-story everything is not checkable. */
export function chipStatus(r: Result, key: Principle): ChipStatus {
  const mine = r.findings.filter((x) => x.principle === key);
  const na = !r.hasStory || !!r.nonStory || ((key === "iso" || key === "gwd") && !r.hasCrit);
  if (mine.some((x) => x.kind === "hinweis")) return "hin";
  if (mine.some((x) => x.kind === "frage")) return "fra";
  return na ? "na" : "ok";
}

/**
 * WCAG 2.5.3 (Label in Name): the accessible name must contain the visible label.
 * The prototype names the „Sprache“ chip „Sprachkriterien“; we prefix the label there.
 */
function labelInName(label: string, full: string): string {
  return full.toLowerCase().includes(label.toLowerCase()) ? full : `${label} – ${full}`;
}

export function chips(r: Result, lang: Lang): ChipView[] {
  const U = UI[lang];
  const word: Record<ChipStatus, string> = { hin: U.stHin, fra: U.stFra, na: U.stNa, ok: U.stOk };
  return PRINCIPLE_KEYS.map((key) => {
    const status = chipStatus(r, key);
    const [label, full] = CHIPS[lang][key];
    return { key, label, name: labelInName(label, full), status, statusWord: word[status] };
  });
}

export function counts(r: Result): { hints: number; questions: number } {
  const hints = r.findings.filter((x) => x.kind === "hinweis").length;
  return { hints, questions: r.findings.length - hints };
}

/** Summary in words – no score. */
export function summary(r: Result, lang: Lang): string {
  const U = UI[lang];
  if (r.nonStory) return U.nonStoryH(r.nonStory.type);
  const { hints, questions } = counts(r);
  return U.summary(hints, questions);
}

/** The sentence that says what to do first. */
export function lead(r: Result, lang: Lang): string {
  const U = UI[lang];
  if (r.nonStory) return U.nonStoryLead;
  const { hints, questions } = counts(r);
  const top = r.findings[0];
  if (!hints) return questions ? U.leadQ : U.leadNone;
  if (top.rule === "big") return U.leadBig;
  if (top.rule === "tpl") return U.leadTpl;
  if (top.principle === "T") return U.leadT;
  return U.leadTop(top.title);
}

export interface CardText {
  code: string;
  principle: string;
  kindLabel: string;
  excerpt: string;
  where: string;
  hasSpan: boolean;
}

/** Texts of a finding card. The excerpt is quoted in the language of the story. */
export function cardText(x: Finding, r: Result, lang: Lang): CardText {
  const U = UI[lang];
  const sp = x.spans[0];
  const more = x.spans.length > 1 ? U.more(x.spans.length - 1) : "";
  return {
    code: CODES[lang][x.principle],
    principle: SOURCES[lang][x.principle],
    kindLabel: x.kind === "hinweis" ? U.stHin : U.stFra,
    excerpt: sp ? MSG[r.lang].q(sp.text) : x.field === "criteria" ? U.critField : U.wholeStory,
    where: (x.field === "criteria" ? U.inCrit : U.inStory) + more,
    hasSpan: !!sp,
  };
}

/** Stable key of a card so that its open state survives a re-check of the same text. */
export function cardKey(x: Finding): string {
  const sp = x.spans[0];
  return x.rule + "-" + x.field + "-" + x.title + "-" + (sp ? sp.text : "");
}

/** Count of non-empty criteria lines, as in the counter below the fields. */
export function shorten(s: string, max = 90): string {
  const t = s.trim();
  return t.length > max ? t.slice(0, max) + " …" : t;
}
