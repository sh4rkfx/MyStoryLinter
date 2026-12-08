/* Test oracle: runs the engine code of the prototype (docs/reference/lintmystory-prototyp-referenz.html)
   so that the TypeScript port can be compared against it. Test-only – never shipped. */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const HTML = readFileSync(resolve(__dirname, "../../../../docs/reference/lintmystory-prototyp-referenz.html"), "utf8");

function slice(from: string, to: string): string {
  const a = HTML.indexOf(from);
  const b = HTML.indexOf(to, a);
  if (a < 0 || b < 0) throw new Error("Prototype marker not found: " + from + " / " + to);
  return HTML.slice(a, b);
}

/* eslint-disable @typescript-eslint/no-explicit-any */
export interface Oracle {
  analyze: (s: string, c: string, opts?: { force?: boolean }) => any;
  splitBlock: (t: string) => any;
  ticketType: (s: string, c: string) => any;
  verb3sg: (w: string, plural?: boolean) => string;
  detectLang: (t: string) => string;
  parseStory: (s: string) => any;
  parseCrit: (c: string) => any;
  W: Record<string, any>;
  PRESETS: Record<string, { story: string; crit: string }>;
}

/** Deliberate, documented deviations from the prototype, applied to the oracle so the comparison stays exact. */
export const DEVIATIONS: [string, string, string][] = [
  [
    "D1: pronoun span after a sentence end excluded „. “",
    "var lead = /^(\\s*(?:[-*•]\\s*)?|[.!?]\\s+)/u.exec(m.text)[0].length;",
    "var lead = /^([.!?]\\s+|\\s*(?:[-*•]\\s*)?)/u.exec(m.text)[0].length;",
  ],
  [
    "D2a: German goal message for a want without a verb",
    'clause: function (c) { return "Gegeben [Ausgangslage], wenn [Auslöser], dann ist nachweisbar, " + c + "."; },',
    'clause: function (c) { return "Gegeben [Ausgangslage], wenn [Auslöser], dann ist nachweisbar, " + c + "."; }, goal: function (w) { return "Gegeben [Ausgangslage], wenn [Auslöser], dann [beobachtbares Ergebnis] – Ziel: „" + w + "“."; },',
  ],
  [
    "D2b: German want without a verb → goal form, none when own criteria exist",
    "out.push({ text: L.imp.action(conj(lang, clean)), from: clean });",
    "{ if (lang === \"de\" && !isVerbDe(clean.split(/\\s+/).pop())) { if (!crit.length) out.push({ text: L.imp.goal(clean), from: clean }); } else out.push({ text: L.imp.action(conj(lang, clean)), from: clean }); }",
  ],
  [
    "D3: leading [tag], ticket key or list marker is masked before the story is checked",
    'var s = story || "", c = critText || "";',
    'var s = (function (t) { var m = /^(?:\\s*(?:\\[[^\\]\\n]{1,40}\\]|[A-Z][A-Z0-9]{1,9}-\\d+:?|#\\d+:?|[-*•])(?=\\s))+/u.exec(t); if (!m || !t.slice(m[0].length).trim()) return t; return m[0].replace(/[^\\n]/g, " ") + t.slice(m[0].length); })(story || ""), c = critText || "";',
  ],
  [
    "D4a: and/or counts for „Zu groß“ only when at least one joins activities; in-word / and & between terms do not count",
    'var nConj = all(wantT, new RegExp(wre(W.conj).source + "|/|&", "giu")).length;',
    `var cj = (function () { var ms = all(wantT, new RegExp(wre(W.conj).source + "|/|&", "giu")), n = 0, a = 0, NA = ["a", "an", "the", "my", "our", "your", "their", "his", "her", "its", "all", "some", "any", "each", "every", "this", "that", "these", "those"]; function act(t) { if (lang === "de") return isVerbDe(t.trim().split(/\\s+/).pop() || ""); var ws = t.trim().split(/\\s+/).filter(Boolean), w0 = (ws[0] || "").toLowerCase(); return ws.length >= 2 && NA.indexOf(w0) < 0 && !/^\\d/.test(w0) && W.formats.indexOf(w0) < 0 && W.channels.indexOf(w0) < 0; } ms.forEach(function (m, i) { var left = wantT.slice(i ? ms[i - 1].end : 0, m.start), right = wantT.slice(m.end, i + 1 < ms.length ? ms[i + 1].start : wantT.length); var inWord = /^[/&]$/.test(m.text) && /[\\p{L}\\d]$/u.test(left) && /^[\\p{L}\\d]/u.test(right); var action = lang === "de" ? act(left) && act(right) : !inWord && act(right); if (inWord && !action) return; n++; if (action) a++; }); return { count: n, actions: a }; })(), nConj = cj.count;`,
  ],
  [
    "D4b: and/or reason only with an activity join",
    "if (nConj >= 2) reasons.push(L.big.conj(nConj));",
    "if (nConj >= 2 && cj.actions >= 1) reasons.push(L.big.conj(nConj));",
  ],
  [
    "D4c: terms joined twice or more, no other reason → question „Mehrere Dinge im Wunsch?“",
    'if (reasons.length) f.push(F({ p: "S", rule: "big",',
    'if (!reasons.length && nConj >= 2) f.push(F({ p: "S", rule: "multi", kind: "frage", spans: [p.want || whole], title: L.multi.t, weight: 3, why: L.multi.w(nConj), suggestion: L.multi.s })); else if (reasons.length) f.push(F({ p: "S", rule: "big",',
  ],
  [
    "D4d: German message for the question",
    'big: { t: "Zu groß"',
    'multi: { t: "Mehrere Dinge im Wunsch?", w: function (n) { return n + "× „und/oder“ verbinden hier Begriffe, keine Tätigkeiten. Das ist oft in Ordnung – manchmal steckt aber mehr als eine Story dahinter."; }, s: "Liefert jeder Begriff für sich schon Wert? Dann schneide die Story nach Daten – siehe „Schneiden mit SPIDR“. Sonst passt sie so." }, big: { t: "Zu groß"',
  ],
  [
    "D4e: English message for the question",
    'big: { t: "Too big"',
    'multi: { t: "Several things in the want?", w: function (n) { return n + "× “and/or” join terms here, not activities. That is often fine – but sometimes more than one story hides behind it."; }, s: "Does each term deliver value on its own? Then split the story by data – see “Splitting with SPIDR”. Otherwise it is fine as it is." }, big: { t: "Too big"',
  ],
  [
    "D5a: German want formulas „soll ich“, „sollte ich“",
    '"würde ich gerne", "würde ich gern",',
    '"würde ich gerne", "würde ich gern", "soll ich", "sollte ich",',
  ],
  [
    "D5b: German want formulas „sollen wir“, „sollten wir“",
    '"hätten wir gerne", "hätten wir gern",',
    '"hätten wir gerne", "hätten wir gern", "sollen wir", "sollten wir",',
  ],
  [
    "D5c: English want formulas „… to be able to“, „I'd love to“",
    `"i'm able to", "i am able to",`,
    `"i'm able to", "i am able to", "i would like to be able to", "i'd like to be able to", "i would love to", "i'd love to", "we want to be able to", "we need to be able to", "we would like to be able to", "we'd like to be able to",`,
  ],
  [
    "D5d: „, um sie abzulegen“ – zu inside a separable verb",
    "var um = /(?<![\\p{L}])um(?![\\p{L}])(?=[^.!?\\n]*\\szu\\s)/iu.exec(s); if (um) c.push({ start: um.index, end: um.index + 2, text: um[0] });",
    "var um = /(?<![\\p{L}])um(?![\\p{L}])(?=[^.!?\\n]*\\szu\\s)/iu.exec(s) || /,\\s*um(?![\\p{L}])(?=[^.!?\\n]*\\s(?:ab|an|auf|aus|bei|dar|durch|ein|fest|frei|her|heraus|herunter|hin|hinzu|hoch|los|mit|nach|vor|vorbei|weg|weiter|wieder|zurück|zusammen)zu\\p{L}{2,}(?![\\p{L}]))/iu.exec(s); if (um) { var at = um.index + um[0].length - 2; c.push({ start: at, end: at + 2, text: s.slice(at, at + 2) }); }",
  ],
  [
    "D5e: a want formula directly in the benefit clause is not the want",
    "var wm = first(s, wre(W.want));\n  var bm = firstBenefit(s);",
    "var bm = firstBenefit(s);\n  var wm = all(s, wre(W.want)).filter(function (m) { return !(bm && m.start >= bm.end && !/[,.;!?\\n]/.test(s.slice(bm.end, m.start))); })[0] || null;",
  ],
  [
    "D6a: superlatives become a question",
    'add(W.superl, "superl", L.superl.s);',
    'add(W.superl, "superl", L.superl.s, 3, "frage");',
  ],
  [
    "D6b: add() passes the kind",
    "function add(list, rule, sug, kindW) {",
    "function add(list, rule, sug, kindW, kind) {",
  ],
  [
    "D6c: kind of a language finding",
    'out.push(F({ p: "sprache", rule: rule, field: field,',
    'out.push(F({ p: "sprache", rule: rule, kind: kind || "hinweis", field: field,',
  ],
  [
    "D6d: a language question adds no placeholder",
    'if (x.field !== field || x.p !== "sprache") return;',
    'if (x.field !== field || x.p !== "sprache" || x.kind === "frage") return;',
  ],
  [
    "D6e: German superlative message as a question",
    'superl: { t: "Superlativ oder Pauschalaussage", w: "Superlative und Wörter wie „alle“ oder „immer“ sind nicht prüfbar oder unbegrenzt.", s: function (w) { return "Grenze „" + w + "“ ein: Welche Fälle genau, welcher Höchst- oder Mindestwert?"; } },',
    'superl: { t: "Superlativ oder Pauschalaussage?", w: "Superlative und Wörter wie „alle“ oder „immer“ sind oft gewollt – manchmal aber unbegrenzt und nicht prüfbar.", s: function (w) { return "Gilt „" + w + "“ wirklich ohne Ausnahme? Dann passt es. Sonst grenze ein: Welche Fälle genau, welcher Höchst- oder Mindestwert?"; } },',
  ],
  [
    "D6f: English superlative message as a question",
    'superl: { t: "Superlative or sweeping claim", w: "Superlatives and words like “every” or “always” are untestable or unbounded.", s: function (w) { return "Narrow down “" + w + "”: which cases exactly, which maximum or minimum?"; } },',
    'superl: { t: "Superlative or sweeping claim?", w: "Superlatives and words like “every” or “always” are often intended – but sometimes unbounded and untestable.", s: function (w) { return "Does “" + w + "” really hold without exception? Then it is fine. Otherwise narrow it down: which cases exactly, which maximum or minimum?"; } },',
  ],
  [
    "D7a: clause helpers (also used by D8)",
    "function smells(L, text, field) {",
    `function clauseAt(text, start, end) { var re = /[,;:.!?\\n]|(?<![\\p{L}])(?:dann|then)(?![\\p{L}])/giu, a = 0, b = text.length, m; while ((m = re.exec(text)) !== null) { if (m.index + m[0].length <= start) a = m.index + m[0].length; else if (m.index >= end) { b = m.index; break; } } return { start: a, end: b }; }
function inCondition(text, start, end) { var c = clauseAt(text, start, end); return /(?<![\\p{L}])(?:wenn|falls|sobald|sofern|solange|gegeben|angenommen|if|when|whenever|once|as long as|given|unless)(?![\\p{L}])/iu.test(text.slice(c.start, start)); }
function numberInClause(text, start, end) { var c = clauseAt(text, start, end); return /\\d/.test(text.slice(c.start, c.end)); }
function smells(L, text, field) {`,
  ],
  [
    "D7b: no comparison finding with a number in its clause or inside a condition",
    'if (rule === "comp" && /\\s(als|than)\\s/iu.test(text.slice(m.end, m.end + 30))) return;',
    'if (rule === "comp" && /\\s(als|than)\\s/iu.test(text.slice(m.end, m.end + 30))) return; if (rule === "comp" && (numberInClause(text, m.start, m.end) || inCondition(text, m.start, m.end))) return;',
  ],
  [
    "D8: no negation finding inside a condition (uses the D7a helpers)",
    "if (rule === \"comp\" && (numberInClause(text, m.start, m.end) || inCondition(text, m.start, m.end))) return;",
    "if (rule === \"comp\" && (numberInClause(text, m.start, m.end) || inCondition(text, m.start, m.end))) return; if (rule === \"neg\" && inCondition(text, m.start, m.end)) return;",
  ],
  [
    "D9a: German pronoun – expletive „es“ skipped, question unless ≥ 2 nouns precede",
    'out.push(F({ p: "sprache", rule: "pron", field: field, spans: [sp], title: L.pron.t,',
    `var kind = "hinweis"; if (/^(es|dies)$/iu.test(sp.text)) { if (/^es\\s+(?:gibt|geht\\s+um|handelt\\s+sich|(?:ist|sind|soll|sollte|muss|müsste|kann|könnte|wird|wäre)(?![\\p{L}])[^.!?\\n]*(?<![\\p{L}])(?:möglich|nötig|notwendig|erforderlich|wichtig)(?![\\p{L}]))/iu.test(text.slice(sp.start).split(/[.!?\\n]/u)[0])) return; var prev = text.slice(0, m.start).replace(/[\\s.!?]+$/u, ""); var sen = prev.slice(Math.max(prev.lastIndexOf("."), prev.lastIndexOf("!"), prev.lastIndexOf("?"), prev.lastIndexOf("\\n")) + 1); var ws = sen.match(/[\\p{L}\\p{N}][\\p{L}\\p{N}-]*/gu) || []; if (ws.slice(1).filter(function (w) { return /^\\p{Lu}/u.test(w); }).length < 2) kind = "frage"; }
    out.push(F({ p: "sprache", rule: "pron", kind: kind, field: field, spans: [sp], title: kind === "frage" ? L.pron.tq : L.pron.t,`,
  ],
  [
    "D9b: German question title",
    'pron: { t: "Unklares Pronomen", w:',
    'pron: { t: "Unklares Pronomen", tq: "Unklares Pronomen?", w:',
  ],
  [
    "D9c: English question title (type only; English stays a finding)",
    'pron: { t: "Unclear pronoun", w:',
    'pron: { t: "Unclear pronoun", tq: "Unclear pronoun?", w:',
  ],
  [
    "D10a: rule „minimal“ – brackets, notes after „;“, asides after a spaced dash",
    "  /* V */",
    `  (function () { var out = []; function sEnd(a) { var m = /[.!?\\n]/u.exec(s.slice(a)); return m ? a + m.index : s.length; } var m, re = /(?<=^|\\s)\\([^()\\n]+\\)/gu; while ((m = re.exec(s)) !== null) out.push({ start: m.index, end: m.index + m[0].length, text: m[0] }); re = /;/gu; while ((m = re.exec(s)) !== null) { var t = trimSpan(s, m.index + 1, sEnd(m.index + 1)); if (t) out.push(t); } var ds = all(s, /\\s[–—-]\\s/gu); for (var i = 0; i < ds.length; i++) { var a = ds[i].end, e = sEnd(a), cl = ds[i + 1] && ds[i + 1].start < e ? ds[i + 1].start : -1; var t2 = trimSpan(s, a, cl >= 0 ? cl : e); if (t2) out.push(t2); if (cl >= 0) i++; } out.sort(function (x, y) { return x.start - y.start; }).forEach(function (sp) { f.push(F({ p: "vorlage", rule: "minimal", spans: [sp], title: L.minimal.t, weight: 4, why: L.minimal.w, suggestion: L.minimal.s(sp.text) })); }); })();
  /* V */`,
  ],
  [
    "D10b: German message",
    'vmiss: { t: "Nutzen fehlt"',
    'minimal: { t: "Mehr als Rolle, Wunsch und Nutzen", w: "Klammern, Notizen und Lösungsdetails machen die Story länger, aber nicht klarer. Sie gehören in die Beschreibung oder in die Akzeptanzkriterien.", s: function (w) { return "Verschiebe „" + w + "“ in die Beschreibung oder in die Akzeptanzkriterien."; } }, vmiss: { t: "Nutzen fehlt"',
  ],
  [
    "D10c: English message",
    'vmiss: { t: "Benefit missing"',
    'minimal: { t: "More than role, want and benefit", w: "Brackets, notes and solution details make the story longer, not clearer. They belong in the description or the acceptance criteria.", s: function (w) { return "Move “" + w + "” to the description or the acceptance criteria."; } }, vmiss: { t: "Benefit missing"',
  ],
  [
    "D11a: rule „twice“ – a second want formula (after the benefit only in a new sentence)",
    "  /* T, G/W/D, ISO */",
    `  (function () { var bm = firstBenefit(s); var ws = all(s, wre(W.want)).filter(function (m) { return !bm || m.start < bm.start || /[.!?\\n]/u.test(s.slice(bm.end, m.start)); }); if (ws.length >= 2) f.push(F({ p: "S", rule: "twice", spans: [ws[1]], title: L.twice.t, weight: 9, why: L.twice.w, suggestion: L.twice.s(ws[1].text) })); })();
  /* T, G/W/D, ISO */`,
  ],
  [
    "D11b: German message",
    'vmiss: { t: "Nutzen fehlt"',
    'twice: { t: "Zwei Stories in einem Text", w: "Der Text enthält die Vorlage mehr als einmal. Jede Story sollte einzeln geschätzt, priorisiert und geliefert werden können.", s: function (w) { return "Teile den Text in zwei Stories – ab „" + w + "“."; } }, vmiss: { t: "Nutzen fehlt"',
  ],
  [
    "D11c: English message",
    'vmiss: { t: "Benefit missing"',
    'twice: { t: "Two stories in one text", w: "The text contains the template more than once. Each story should be estimated, prioritised and delivered on its own.", s: function (w) { return "Split the text into two stories – starting at “" + w + "”."; } }, vmiss: { t: "Benefit missing"',
  ],
  [
    "D12: Jira key or ≥ 4-digit number after a reference word („siehe 98059“)",
    'var refRe = new RegExp(wre(W.refs).source + "|(?:story|ticket|issue)\\\\s*#?\\\\d+|#\\\\d+", "giu");',
    "var refRe = new RegExp(wre(W.refs).source + \"|(?:story|ticket|issue)\\\\s*#?\\\\d+|#\\\\d+|\" + \"(?<![\\\\p{L}])(?:siehe|vgl\\\\.|wie in|wie bei|see|cf\\\\.|as in)\\\\s+(?:[A-Z][A-Z0-9]{1,9}-\\\\d+|\\\\d{4,}(?!\\\\d|[.,]\\\\d)(?!\\\\s*(?:%|\u20ac|\\\\$|mb|gb|kb|ms|sekunden?|minuten?|stunden?|tagen?|zeilen|eintr\u00e4ge|seconds?|minutes?|hours?|days?|rows|entries)(?![\\\\p{L}])))\", \"giu\");",
  ],
  [
    "D13a: rule „dupcrit“ – a criterion equal to an earlier one",
    "    var notG = crit.filter(function (k) { return !isGwd(k.text); });",
    `    var seenC = {}; crit.forEach(function (k) { var key = k.text.toLowerCase().replace(/\\s+/gu, " ").replace(/[\\s.;,!?:]+$/u, "").trim(); if (seenC[key]) f.push(F({ p: "T", rule: "dupcrit", field: "criteria", spans: [k], title: L.dupcrit.t, weight: 4, why: L.dupcrit.w, suggestion: L.dupcrit.s(k.text) })); seenC[key] = true; });
    var notG = crit.filter(function (k) { return !isGwd(k.text); });`,
  ],
  [
    "D13b: German message",
    'vmiss: { t: "Nutzen fehlt"',
    'dupcrit: { t: "Kriterium doppelt", w: "Dasselbe Kriterium steht mehrfach da. Das verlängert die Liste, ohne mehr zu prüfen.", s: function (w) { return "Streiche die Wiederholung von „" + w + "“."; } }, vmiss: { t: "Nutzen fehlt"',
  ],
  [
    "D13c: English message",
    'vmiss: { t: "Benefit missing"',
    'dupcrit: { t: "Criterion duplicated", w: "The same criterion appears more than once. That lengthens the list without testing anything more.", s: function (w) { return "Delete the repetition of “" + w + "”."; } }, vmiss: { t: "Benefit missing"',
  ],
  [
    "D14a: rule „gwdorder“ – Given → When → Then out of order (whole words)",
    "    crit.forEach(function (k) {\n      var cj = all(k.text, wre(W.singConj));",
    `    crit.forEach(function (k) { function kw(w) { return new RegExp("(?<![\\\\p{L}])(?:" + w + ")(?![\\\\p{L}])", "iu").exec(k.text); } var g = kw("gegeben|angenommen|given"), w = kw("wenn|sobald|when"), t = kw("dann|then"); if (g && w && t && !(g.index < w.index && w.index < t.index)) f.push(F({ p: "gwd", rule: "gwdorder", field: "criteria", spans: [k], title: L.gwdorder.t, weight: 5, why: L.gwdorder.w, suggestion: L.gwdorder.s })); });
    crit.forEach(function (k) {
      var cj = all(k.text, wre(W.singConj));`,
  ],
  [
    "D14b: German message",
    'vmiss: { t: "Nutzen fehlt"',
    'gwdorder: { t: "Reihenfolge Gegeben → Wenn → Dann", w: "Das Kriterium nennt alle drei Teile, aber nicht in dieser Reihenfolge. Leser erwarten erst die Ausgangslage, dann den Auslöser, zuletzt das Ergebnis.", s: "Stelle das Kriterium um: „Gegeben [Ausgangslage], wenn [Auslöser], dann [Ergebnis].“" }, vmiss: { t: "Nutzen fehlt"',
  ],
  [
    "D14c: English message",
    'vmiss: { t: "Benefit missing"',
    'gwdorder: { t: "Order Given → When → Then", w: "The criterion names all three parts, but not in this order. Readers expect the starting point first, then the trigger, then the result.", s: "Reorder the criterion: “Given [starting point], when [trigger], then [result].”" }, vmiss: { t: "Benefit missing"',
  ],
  [
    "D15a: rule „gwdwhen“ – more than one trigger after the starting point → question (placed after D14a)",
    "suggestion: L.gwdorder.s })); });",
    `suggestion: L.gwdorder.s })); });
    crit.forEach(function (k) { var g = /(?<![\\p{L}])(?:gegeben|angenommen|given)(?![\\p{L}])/iu.exec(k.text), from = g ? g.index + g[0].length : 0; var ts = all(k.text, /(?<![\\p{L}])(?:wenn|sobald|when)(?![\\p{L}])(?!\\s+(?:möglich|nötig|erforderlich)(?![\\p{L}]))/giu).filter(function (m) { return m.start >= from; }); if (ts.length >= 2) f.push(F({ p: "gwd", rule: "gwdwhen", kind: "frage", field: "criteria", spans: [{ start: k.start + ts[1].start, end: k.start + ts[1].end, text: ts[1].text }], title: L.gwdwhen.t, weight: 2, why: L.gwdwhen.w, suggestion: L.gwdwhen.s })); });`,
  ],
  [
    "D15b: German message",
    'vmiss: { t: "Nutzen fehlt"',
    'gwdwhen: { t: "Mehr als ein Auslöser?", w: "Das Kriterium nennt mehr als einen Auslöser. Das kann gewollt sein – oft prüft es dann aber zwei Verhalten auf einmal.", s: "Prüft das Kriterium ein Verhalten? Dann passt es. Sonst teile es: ein Kriterium je Auslöser." }, vmiss: { t: "Nutzen fehlt"',
  ],
  [
    "D15c: English message",
    'vmiss: { t: "Benefit missing"',
    'gwdwhen: { t: "More than one trigger?", w: "The criterion names more than one trigger. That may be intended – but often it then tests two behaviours at once.", s: "Does the criterion test one behaviour? Then it is fine. Otherwise split it: one criterion per trigger." }, vmiss: { t: "Benefit missing"',
  ],
];

const original = slice('var LB = "', "/* ===== UI-Hilfen");
const engine = DEVIATIONS.reduce((code, [name, from, to]) => {
  if (!code.includes(from)) throw new Error("Deviation not applicable: " + name);
  return code.replace(from, to);
}, original);
const presets = slice("var PRESETS = {", "var CHIP_KEYS");

export const oracle: Oracle = new Function(
  engine + "\n" + presets + "\nreturn { analyze, splitBlock, ticketType, verb3sg, detectLang, parseStory, parseCrit, W, PRESETS };",
)();

/** Prototype result in the shape of the TypeScript `Result` (p → principle, optional parts normalised). */
export function oracleAnalyze(s: string, c: string, opts?: { force?: boolean }): any {
  const r = oracle.analyze(s, c, opts);
  const findings = r.findings.map((x: any) => {
    const { p, ...rest } = x;
    return { ...rest, principle: p, spans: rest.spans.filter(Boolean) };
  });
  const out: any = { ...r, findings, spidr: r.spidr || [], implicit: r.implicit || [], improved: r.improved || null };
  if (!out.nonStory) delete out.nonStory;
  return out;
}

export const PRESETS = oracle.PRESETS;
