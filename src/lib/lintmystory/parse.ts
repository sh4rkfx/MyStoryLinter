/* Parsing of story, criteria, pasted blocks and non-story tickets. Ported from the prototype. */
import type { NonStory, ParsedStory, Span } from "./types";
import { W } from "./wordlists";
import { all, first, trimSpan, wre } from "./util";

/** Irregular German verbs: infinitive → 3rd person singular. */
const IRR: Record<string, string> = {
  werden: "wird", sein: "ist", haben: "hat", "können": "kann", "müssen": "muss", "dürfen": "darf", wissen: "weiß", geben: "gibt", nehmen: "nimmt",
  sehen: "sieht", lesen: "liest", laden: "lädt", halten: "hält", lassen: "lässt", fahren: "fährt", tragen: "trägt", schlagen: "schlägt", treffen: "trifft",
  sprechen: "spricht", helfen: "hilft", gelten: "gilt", empfehlen: "empfiehlt", vergessen: "vergisst", messen: "misst", schließen: "schließt", werfen: "wirft",
  fallen: "fällt", laufen: "läuft", stoßen: "stößt",
};
const IRR_KEYS = Object.keys(IRR).sort((a, b) => b.length - a.length);

/**
 * German infinitive → 3rd person singular („Die Rate soll … berechnet werden“ → „… berechnet wird“).
 * Handles irregular verbs with separable prefixes (herunterladen → herunterlädt). Plural stays infinitive.
 */
export function verb3sg(w: string, plural?: boolean): string {
  if (plural) return w;
  for (const k of IRR_KEYS) {
    if (w === k || (w.length > k.length + 1 && w.slice(-k.length) === k)) return w.slice(0, -k.length) + IRR[k];
  }
  if (/(ern|eln)$/.test(w)) return w.slice(0, -1) + "t";
  if (/en$/.test(w)) {
    const st = w.slice(0, -2);
    return st + (/([td]|(?:ch|[^aeiouäöülrh])[nm])$/.test(st) ? "et" : "t");
  }
  return w;
}

export function lowerArticle(t: string): string {
  return t.replace(/^(Der|Die|Das|Ein|Eine|Unser|Unsere|The|Our|A|An|It|Es|Man|Users|Customers|People|Everyone)(?![\p{L}])/u, (x) => x.toLowerCase());
}

/**
 * D5 (#20): „, um sie abzulegen“ – „zu“ inside a separable verb, after a known prefix. Only after a comma, so that
 * „um 8 Uhr“ and words that merely contain „zu“ do not count.
 */
const UM_INFIX = /,\s*um(?![\p{L}])(?=[^.!?\n]*\s(?:ab|an|auf|aus|bei|dar|durch|ein|fest|frei|her|heraus|herunter|hin|hinzu|hoch|los|mit|nach|vor|vorbei|weg|weiter|wieder|zurück|zusammen)zu\p{L}{2,}(?![\p{L}]))/iu;

/** Benefit keyword: word list plus „um … zu“ and „so I can“. Earliest match wins. */
export function firstBenefit(s: string): Span | null {
  const c: (Span | null)[] = [first(s, wre(W.benefit))];
  const um = /(?<![\p{L}])um(?![\p{L}])(?=[^.!?\n]*\szu\s)/iu.exec(s) || UM_INFIX.exec(s);
  if (um) {
    const at = um.index + um[0].length - 2;
    c.push({ start: at, end: at + 2, text: s.slice(at, at + 2) });
  }
  const so = /(?<![\p{L}])so(?=\s+(?:i|we|they|you)\s+(?:can|could|will)(?![\p{L}]))/iu.exec(s);
  if (so) c.push({ start: so.index, end: so.index + 2, text: so[0] });
  const found = c.filter((x): x is Span => x !== null).sort((a, b) => a.start - b.start);
  return found[0] || null;
}

const CRIT_HEAD = /^\s*(?:h\d\.\s*|#{1,6}\s*)?(?:\*\*|__)?\s*(akzeptanzkriterien|akzeptanzkriterium|abnahmekriterien|kriterien|acceptance criteria|acceptance criterion|criteria|ac|acs|aks)\s*(?:\*\*|__)?\s*(?::\s*(.*?))?\s*$/iu;
const STORY_HEAD = /^\s*(?:h\d\.\s*|#{1,6}\s*)?(?:\*\*|__)?\s*(user story|story|beschreibung|description)\s*(?:\*\*|__)?\s*:?\s*(?:\*\*|__)?\s*/iu;
const STORY_HEAD_ONLY = /^\s*(?:h\d\.\s*|#{1,6}\s*)?(?:\*\*|__)?\s*(user story|story|beschreibung|description)\s*(?:\*\*|__)?\s*:?\s*$/iu;

export interface SplitResult {
  story: string;
  crit: string;
  /** Number of criteria taken over. */
  n: number;
}

/**
 * Split a pasted block (Jira, Markdown …) into story and criteria at a heading such as
 * „Akzeptanzkriterien“, „AC“ or „Acceptance criteria“. Returns null if there is no such heading.
 */
export function splitBlock(t: string): SplitResult | null {
  const lines = t.replace(/\r\n?/g, "\n").split("\n");
  let hi = -1;
  let inline = "";
  for (let i = 0; i < lines.length; i++) {
    const mm = CRIT_HEAD.exec(lines[i]);
    if (mm) { hi = i; inline = mm[2] || ""; break; }
  }
  if (hi < 0) return null;
  const crit = [inline].concat(lines.slice(hi + 1))
    .map((l) => l.replace(/^\s*(?:[-*•#]+|\d+[.)]|\[[ xX]\])\s*/u, "").trim())
    .filter(Boolean);
  if (!crit.length) return null;
  const story = lines.slice(0, hi).map((l) => {
    const sm = STORY_HEAD.exec(l);
    return sm && STORY_HEAD_ONLY.test(l) ? "" : (sm && /:/.test(sm[0]) ? l.slice(sm[0].length) : l);
  }).join("\n").replace(/\n{3,}/g, "\n\n").trim();
  return { story, crit: crit.join("\n"), n: crit.length };
}

/** Recognise a bug report or technical task. Weak bug signals count only from two. */
export function ticketType(s: string, c: string): NonStory | null {
  const t = s + "\n" + c;
  let m: RegExpExecArray | null;
  if ((m = /(?:^|\n)\s*(?:\*\*)?(bug|fehler|defekt|incident|störung)(?:\*\*)?\s*[:\-–]/iu.exec(t))) return { type: "bug", signal: m[1] };
  if ((m = /(steps to reproduce|repro steps|schritte zum (?:nachstellen|reproduzieren)|reproduktionsschritte|erwartetes verhalten|expected (?:result|behaviou?r)|tatsächliches verhalten|actual (?:result|behaviou?r)|ist-verhalten|soll-verhalten|stack ?trace|nullpointer|fehlercode|error code)/iu.exec(t))) return { type: "bug", signal: m[1] };
  const weak = all(t, /(funktioniert nicht|geht nicht|stürzt ab|kaputt|fehlermeldung|doesn't work|does not work|is broken|crash(?:es|ed)?|error message|exception)/giu);
  if (weak.length >= 2) return { type: "bug", signal: weak[0].text };
  if ((m = /(?:^|\n)\s*(?:\*\*)?(task|aufgabe|todo|chore|tech(?:nical)? (?:task|debt)|technische aufgabe|technische schuld)(?:\*\*)?\s*[:\-–]/iu.exec(t))) return { type: "task", signal: m[1] };
  if ((m = /^\s*(refactor|refaktorieren|refaktorisieren|upgrade|update|aktualisieren|migrate|migrieren|bump|rename|umbenennen|deploy|konfigurieren|configure|set up|einrichten)(?![\p{L}])/iu.exec(s))) return { type: "task", signal: m[1] };
  return null;
}

/** Recognise role, want and benefit – in the template and in free phrasings. */
/**
 * D3 (#17): a leading [tag], ticket key (ABC-123, #123, optionally with „:“) or list marker (-, *, •) is not part of
 * the story. It is replaced by spaces of the same length, so every position still points into the original text.
 * AQUSA's well-formed rule lost 56 of its 60 false positives to such prefixes (Lucassen et al., REJ 2016).
 */
const PREFIX = /^(?:\s*(?:\[[^\]\n]{1,40}\]|[A-Z][A-Z0-9]{1,9}-\d+:?|#\d+:?|[-*•])(?=\s))+/u;

export function maskPrefix(s: string): string {
  const m = PREFIX.exec(s);
  if (!m || !s.slice(m[0].length).trim()) return s;
  return m[0].replace(/[^\n]/g, " ") + s.slice(m[0].length);
}

export function parseStory(s: string): ParsedStory {
  const r: ParsedStory = { role: null, want: null, benefit: null, hasBenefitKw: false, benefitKw: "", wantOut: null, wantForm: "plain", transformed: false, clause: null };
  const rm = W.roleIntro.exec(s);
  const bm = firstBenefit(s);
  /* D5 (#20): a want formula directly in the benefit clause („so that I can …“) is not the want. */
  const wm = all(s, wre(W.want)).find((m) => !(bm && m.start >= bm.end && !/[,.;!?\n]/.test(s.slice(bm.end, m.start)))) || null;
  const end = (from: number) => (bm && bm.start > from ? bm.start : s.length);
  if (rm) {
    const re = wm ? wm.start : (s.indexOf(",") > 0 ? s.indexOf(",") : Math.min(s.length, rm[0].length + 40));
    r.role = trimSpan(s, rm[0].length, re);
  }
  if (bm) { r.hasBenefitKw = true; r.benefitKw = bm.text.toLowerCase(); r.benefit = trimSpan(s, bm.end, s.length); }
  if (wm) {
    r.want = trimSpan(s, wm.end, end(wm.end));
    if (r.want) {
      r.wantOut = r.want.text;
      if (W.wantNeedsTo.indexOf(wm.text.toLowerCase()) >= 0) {
        if (/^to\s+/i.test(r.want.text)) { r.want = trimSpan(s, r.want.start + 3, r.want.end); r.wantOut = r.want ? r.want.text : null; }
        else r.wantForm = "subj";
      } else if (/^dass\s/i.test(r.want.text)) r.wantForm = "dass";
    }
    return r;
  }
  /* Free phrasings without the template */
  let m: RegExpExecArray | null;
  if ((m = /^\s*es\s+(?:soll|sollte|muss|müsste)\s+möglich\s+sein\s*,?\s*/iu.exec(s))) {
    r.want = trimSpan(s, m[0].length, end(m[0].length));
    if (r.want) { r.wantOut = r.want.text.replace(/\s+zu\s+([\p{L}]+)$/u, " $1").replace(/^zu\s+/u, ""); r.transformed = r.wantOut !== r.want.text; }
  } else if ((m = /^\s*it\s+should\s+be\s+possible\s+to\s+/iu.exec(s))) {
    r.want = trimSpan(s, m[0].length, end(m[0].length));
    if (r.want) r.wantOut = r.want.text;
  } else if ((m = /^\s*(?:wir|ich)\s+(?:wollen|möchten|möchte|will|brauchen|brauche|benötigen|benötige|wünschen uns|wünsche mir|wünschen|wünsche|hätten gerne|hätten gern|hätte gerne|hätte gern|müssen|muss)(?![\p{L}])\s*,?\s*/iu.exec(s))) {
    r.want = trimSpan(s, m[0].length, end(m[0].length));
    if (r.want) { r.wantOut = r.want.text; r.wantForm = /^dass\s/i.test(r.want.text) ? "dass" : "plain"; }
  } else if ((m = /^\s*((?:der|die|das|ein|eine|unser|unsere)\s+[\p{L}-]+|man|es)\s+(soll|muss|sollte|darf|sollen|müssen|sollten|dürfen)\s+/iu.exec(s))) {
    r.want = trimSpan(s, m[0].length, end(m[0].length));
    if (r.want) {
      const ws = r.want.text.split(/\s+/);
      const plural = /^(sollen|müssen|sollten|dürfen)$/i.test(m[2]);
      ws[ws.length - 1] = verb3sg(ws[ws.length - 1], plural);
      r.wantOut = "dass " + lowerArticle(m[1]) + " " + ws.join(" "); r.wantForm = "dass"; r.transformed = true;
    }
  } else if ((m = /^\s*(?:we|i)\s+(?:want|need|would like|'d like|wish|have to|must)(?![\p{L}])\s*/iu.exec(s))) {
    r.want = trimSpan(s, m[0].length, end(m[0].length));
    if (r.want) {
      if (/^to\s+/i.test(r.want.text)) { r.want = trimSpan(s, r.want.start + 3, r.want.end); r.wantOut = r.want ? r.want.text : null; }
      else { r.wantOut = r.want.text; r.wantForm = "subj"; }
    }
  } else if ((m = /^\s*((?:the|our|a|an)\s+[\p{L}-]+|it|users|customers|people|everyone)\s+(should|must|shall|needs to|has to|have to|need to|will)\s+/iu.exec(s))) {
    r.want = trimSpan(s, m[0].length, end(m[0].length));
    if (r.want) {
      r.wantOut = lowerArticle(m[1]) + " to " + r.want.text; r.wantForm = "subj"; r.transformed = true;
      r.clause = lowerArticle(m[1]) + " " + m[2].toLowerCase() + " " + r.want.text;
    }
  }
  return r;
}

/** One span per non-empty criteria line, list markers removed. Positions refer to the criteria field. */
export function parseCriteria(c: string): Span[] {
  const out: Span[] = [];
  let pos = 0;
  for (const line of c.split("\n")) {
    const a = pos;
    const b = pos + line.length;
    pos = b + 1;
    const m = /^\s*([-*•]|\d+[.)])?\s*/.exec(line)!;
    const t = trimSpan(c, a + m[0].length, b);
    if (t) out.push(t);
  }
  return out;
}

export function bareRole(t: string): string {
  return t.replace(/^(der|die|ein|eine|a|an|the)\s+/iu, "");
}

/** Benefit without a content word after stop-word filtering („damit es einfacher ist“). */
export function isEmptyBenefit(t: string): boolean {
  const words = (t.match(/[\p{L}\p{N}'-]+/gu) || []).map((w) => w.toLowerCase());
  return words.filter((w) => W.empty.indexOf(w) < 0).length < 1;
}
