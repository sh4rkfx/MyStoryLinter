import { analyze } from "../..";
import { ofRule, findings, GOOD_DE, GOOD_EN, GOOD_CRIT_DE, GOOD_CRIT_EN } from "../../__tests__/run";
import type { RuleId } from "../../types";

const DE = (want: string) => `Als Sachbearbeiterin möchte ich ${want}, damit ich Rückfragen beantworte.`;
const EN = (want: string) => `As a clerk, I want to ${want}, so that I can answer questions.`;

describe("rule: language criteria", () => {
  it.each<[RuleId, string, string, string]>([
    ["vague", "Rechnungen schnell exportieren", "schnell", "Vages Wort"],
    ["superl", "immer alle Rechnungen exportieren", "immer", "Superlativ oder Pauschalaussage?"],
    ["comp", "Rechnungen einfacher exportieren", "einfacher", "Vergleich ohne Bezug"],
    ["loop", "Rechnungen wenn möglich exportieren", "wenn möglich", "Schlupfloch"],
    ["open", "Rechnungen, Gutschriften usw. exportieren", "usw.", "Offenes Ende"],
    ["neg", "Rechnungen nicht doppelt exportieren", "nicht", "Verneinung"],
    ["buzz", "Rechnungen nahtlos exportieren", "nahtlos", "Floskel ohne Aussage"],
    ["incref", "Rechnungen siehe Konzept exportieren", "siehe Konzept", "Unvollständiger Verweis"],
  ])("%s → finding (DE)", (rule, want, word, title) => {
    const f = ofRule(DE(want), "", rule);
    expect(f.length).toBeGreaterThan(0);
    expect(f[0].spans[0].text).toBe(word);
    expect(f[0].title).toBe(title);
    expect(f[0].principle).toBe("sprache");
  });

  it.each<[RuleId, string, string, string]>([
    ["vague", "export invoices quickly", "quickly", "Vague word"],
    ["superl", "export every invoice", "every", "Superlative or sweeping claim?"],
    ["comp", "export invoices faster", "faster", "Comparison without reference"],
    ["loop", "export invoices if possible", "if possible", "Loophole"],
    ["open", "export invoices, credits etc.", "etc.", "Open-ended list"],
    ["neg", "never export invoices twice", "never", "Negation"],
    ["buzz", "seamlessly export invoices", "seamlessly", "Buzzword without content"],
    ["incref", "export invoices as agreed", "as agreed", "Incomplete reference"],
  ])("%s → finding (EN)", (rule, want, word, title) => {
    const f = ofRule(EN(want), "", rule);
    expect(f.length).toBeGreaterThan(0);
    expect(f[0].spans[0].text).toBe(word);
    expect(f[0].title).toBe(title);
  });

  it("vague words get a type-specific suggestion", () => {
    expect(ofRule(DE("Rechnungen schnell exportieren"), "", "vague")[0].suggestion).toContain("in höchstens [n] Sekunden");
    expect(ofRule(DE("Rechnungen intuitiv exportieren"), "", "vague")[0].suggestion).toContain("ohne Anleitung");
    expect(ofRule(DE("Rechnungen flexibel exportieren"), "", "vague")[0].suggestion).toContain("für [A, B, C]");
    expect(ofRule(DE("Rechnungen korrekt exportieren"), "", "vague")[0].suggestion).toContain("Referenzwert");
    expect(ofRule(DE("Rechnungen robust exportieren"), "", "vague")[0].suggestion).toContain("messbar");
  });

  it("comparison with reference („als …“, „than …“) → no finding", () => {
    expect(ofRule(DE("Rechnungen schneller als heute exportieren"), "", "comp")).toEqual([]);
    expect(ofRule(EN("export invoices faster than today"), "", "comp")).toEqual([]);
  });

  it("unclear pronoun at the start of a sentence → finding (DE, EN)", () => {
    const f = ofRule(GOOD_DE + " Es soll gehen.", "", "pron");
    expect(f).toHaveLength(1);
    expect(f[0].spans[0].text).toBe("Es");
    expect(ofRule(GOOD_EN, "This is shown with 3 rows", "pron")[0].field).toBe("criteria");
  });

  it("pronoun inside a sentence → no finding", () => {
    expect(ofRule(DE("Rechnungen exportieren, wenn es geht"), "", "pron")).toEqual([]);
  });

  it("smells are found in the criteria field too", () => {
    expect(ofRule(GOOD_DE, "Gegeben 3 Rechnungen, wenn ich exportiere, dann sehe ich alles usw.", "open")[0].field).toBe("criteria");
  });

  it("umlauts do not break word boundaries", () => {
    expect(ofRule(DE("Rechnungen übersichtlich anzeigen"), "", "vague")[0].spans[0].text).toBe("übersichtlich");
    expect(ofRule(DE("unübersichtliche Rechnungen bereinigen"), "", "vague")).toEqual([]);
  });

  it("clean text → no language finding (DE, EN)", () => {
    expect(findings(GOOD_DE, GOOD_CRIT_DE).filter((f) => f.principle === "sprache")).toEqual([]);
    expect(findings(GOOD_EN, GOOD_CRIT_EN).filter((f) => f.principle === "sprache")).toEqual([]);
  });
});

describe("D6 – superlatives become a question (#21)", () => {
  it("superlative or sweeping word → question, not a finding (DE, EN)", () => {
    for (const [s, w] of [[DE("immer die beste Vorlage nutzen"), "immer"], [EN("always use the best template"), "always"]]) {
      const f = ofRule(s, "", "superl");
      expect(f.length, s).toBeGreaterThan(0);
      expect(f.every((x) => x.kind === "frage"), s).toBe(true);
      expect(f[0].spans[0].text).toBe(w);
    }
  });

  it("why and suggestion are phrased as a question that allows an intended word", () => {
    const [de] = ofRule(DE("alle Rechnungen exportieren"), "", "superl");
    expect(de.why).toBe("Superlative und Wörter wie „alle“ oder „immer“ sind oft gewollt – manchmal aber unbegrenzt und nicht prüfbar.");
    expect(de.suggestion).toBe("Gilt „alle“ wirklich ohne Ausnahme? Dann passt es. Sonst grenze ein: Welche Fälle genau, welcher Höchst- oder Mindestwert?");
    const [en] = ofRule(EN("export every invoice"), "", "superl");
    expect(en.suggestion).toBe("Does “every” really hold without exception? Then it is fine. Otherwise narrow it down: which cases exactly, which maximum or minimum?");
  });

  it("a language question adds no placeholder to the improved version; a language finding still does", () => {
    const r = analyze(DE("alle Rechnungen schnell exportieren"), "");
    expect(r.improved!.story).not.toContain("[eingrenzen]");
    expect(r.improved!.story).toContain("schnell [messbar machen]");
  });

  it("negative: no superlative → no question", () => {
    expect(ofRule(GOOD_DE, GOOD_CRIT_DE, "superl")).toEqual([]);
    expect(ofRule(GOOD_EN, GOOD_CRIT_EN, "superl")).toEqual([]);
  });
});

describe("D7 – no comparison finding with a number or in a condition (#22)", () => {
  it.each([
    DE("Dateien mit 5 MB oder weniger hochladen"),
    DE("höchstens 3 Klicks oder weniger brauchen"),
    EN("upload files of 5 MB or less"),
  ])("number in the same clause → no finding: %s", (s) => {
    expect(ofRule(s, "", "comp")).toEqual([]);
  });

  it.each([
    ["Gegeben eine Liste, wenn mehr Nutzer angemeldet sind, dann sehe ich die Warteschlange.", "de"],
    ["Falls weniger Platz frei ist, erscheint eine Warnung.", "de"],
    ["Given a list, when more users are logged in, then I see the queue.", "en"],
    ["If less space is free, a warning appears.", "en"],
  ])("comparison in a condition clause → no finding: %s", (crit, lang) => {
    expect(ofRule(lang === "de" ? GOOD_DE : GOOD_EN, crit, "comp")).toEqual([]);
  });

  it("still reported: a bare comparison and the „dann“/„then“ part after a condition (DE, EN)", () => {
    expect(ofRule(DE("Rechnungen schneller exportieren"), "", "comp")).toHaveLength(1);
    const de = ofRule(GOOD_DE, "Gegeben 3 Rechnungen, wenn ich filtere, dann lädt die Liste schneller.", "comp");
    expect(de.map((f) => f.spans[0].text)).toEqual(["schneller"]);
    const en = ofRule(GOOD_EN, "Given 3 invoices, when I filter, then the list loads faster.", "comp");
    expect(en.map((f) => f.spans[0].text)).toEqual(["faster"]);
  });

  it("a number in another clause does not count", () => {
    expect(ofRule(GOOD_DE, "Gegeben 3 Rechnungen, wenn ich filtere, dann sehe ich mehr.", "comp")).toHaveLength(1);
  });
});

describe("D8 – no negation finding in a condition or precondition (#23)", () => {
  it.each([
    ["Gegeben ich bin nicht angemeldet, wenn ich die Seite öffne, dann sehe ich das Anmeldeformular.", "de"],
    ["Gegeben 3 Rechnungen, wenn kein Netz besteht, dann sehe ich eine Offline-Meldung.", "de"],
    ["Given I am not logged in, when I open the page, then I see the login form.", "en"],
    ["Given 3 invoices, when an invoice is never opened, then I see a reminder.", "en"],
  ])("negation in the „Gegeben“/„Wenn“ part → no finding: %s", (crit, lang) => {
    expect(ofRule(lang === "de" ? GOOD_DE : GOOD_EN, crit, "neg")).toEqual([]);
  });

  it("negation in a condition inside the story → no finding (DE, EN)", () => {
    expect(ofRule(DE("Rechnungen erneut senden, falls keine Antwort kommt"), "", "neg")).toEqual([]);
    expect(ofRule(EN("resend invoices, if no answer arrives"), "", "neg")).toEqual([]);
  });

  it("still reported: a plain negation and the „dann“/„then“ part (DE, EN)", () => {
    expect(ofRule("Das System soll keine Daten löschen.", "", "neg")).toHaveLength(1);
    const de = ofRule(GOOD_DE, "Gegeben ich bin nicht angemeldet, wenn ich speichere, dann wird nichts gespeichert und keine Meldung erscheint.", "neg");
    expect(de.map((f) => f.spans[0].text)).toEqual(["keine"]);
    const en = ofRule(GOOD_EN, "Given I am not logged in, when I save, then the form is not stored.", "neg");
    expect(en.map((f) => f.spans[0].text)).toEqual(["not"]);
  });
});

describe("D9 – German pronoun rule only for real ambiguity (#24)", () => {
  const two = "Gegeben eine Rechnung und ein Kunde, wenn ich exportiere, dann sehe ich die Datei.";

  it.each([
    "Es gibt eine Übersicht aller offenen Posten.",
    "Es geht um die Mahnstufe 2.",
    "Es handelt sich um Sammelrechnungen.",
    "Es soll möglich sein, Rechnungen zu exportieren.",
    "Es ist wichtig, dass der Export 3 Spalten hat.",
  ])("expletive „es“ → nothing: %s", (sentence) => {
    expect(ofRule(GOOD_DE, sentence, "pron")).toEqual([]);
    expect(ofRule(GOOD_DE, two + " " + sentence, "pron")).toEqual([]);
  });

  it("„Es“/„Dies“ after a sentence with two or more nouns → finding", () => {
    for (const w of ["Es", "Dies"]) {
      const f = ofRule(GOOD_DE, `${two} ${w} wird gespeichert.`, "pron");
      expect(f, w).toHaveLength(1);
      expect(f[0].kind).toBe("hinweis");
      expect(f[0].title).toBe("Unklares Pronomen");
      expect(f[0].spans[0].text).toBe(w);
    }
  });

  it("„Es“ with at most one noun before, or at the start → question „Unklares Pronomen?“", () => {
    for (const crit of ["Die Rechnung wird erstellt. Es wird gespeichert.", "Es wird gespeichert."]) {
      const f = ofRule(GOOD_DE, crit, "pron");
      expect(f, crit).toHaveLength(1);
      expect(f[0].kind).toBe("frage");
      expect(f[0].title).toBe("Unklares Pronomen?");
    }
  });

  it("English unchanged: „It“/„This“ at the start of a sentence stays a finding", () => {
    for (const crit of ["This is shown with 3 rows", "The invoice is created. It is stored."]) {
      const f = ofRule(GOOD_EN, crit, "pron");
      expect(f, crit).toHaveLength(1);
      expect(f[0].kind).toBe("hinweis");
      expect(f[0].title).toBe("Unclear pronoun");
    }
  });
});
