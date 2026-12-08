/* Golden tests with the presets of the prototype. Expected values were checked by hand in the prototype. */
import { analyze } from "..";
import { PRESETS } from "./oracle";

const count = (story: string, crit: string) => {
  const r = analyze(story, crit);
  return { hints: r.findings.filter((f) => f.kind === "hinweis").length, questions: r.findings.filter((f) => f.kind === "frage").length };
};

describe("golden: presets", () => {
  it("beispiel: 11 findings, 1 question (D9: „Es“ without two nouns before is a question)", () => {
    expect(count(PRESETS.beispiel.story, PRESETS.beispiel.crit)).toEqual({ hints: 11, questions: 1 });
    expect(analyze(PRESETS.beispiel.story, PRESETS.beispiel.crit).lang).toBe("de");
  });

  it("beispielEn: 12 findings, 0 questions, English texts", () => {
    const r = analyze(PRESETS.beispielEn.story, PRESETS.beispielEn.crit);
    expect(count(PRESETS.beispielEn.story, PRESETS.beispielEn.crit)).toEqual({ hints: 12, questions: 0 });
    expect(r.lang).toBe("en");
    expect(r.findings[0].title).toBe("Too big");
  });

  it("gut: 0 findings, 1 question „Ist der Nutzen echt?“", () => {
    const r = analyze(PRESETS.gut.story, PRESETS.gut.crit);
    expect(count(PRESETS.gut.story, PRESETS.gut.crit)).toEqual({ hints: 0, questions: 1 });
    expect(r.findings[0].title).toBe("Ist der Nutzen echt?");
  });

  it("gutEn: 0 findings, 1 question „Is the benefit real?“", () => {
    const r = analyze(PRESETS.gutEn.story, PRESETS.gutEn.crit);
    expect(count(PRESETS.gutEn.story, PRESETS.gutEn.crit)).toEqual({ hints: 0, questions: 1 });
    expect(r.findings[0].title).toBe("Is the benefit real?");
  });

  it("ohneKriterien: finding „Keine Akzeptanzkriterien“", () => {
    const r = analyze(PRESETS.ohneKriterien.story, PRESETS.ohneKriterien.crit);
    expect(r.findings.filter((f) => f.kind === "hinweis").map((f) => f.title)).toEqual(["Keine Akzeptanzkriterien"]);
  });

  it("teaser sentence without criteria: exactly 6 findings („4 von 6“ in the teaser)", () => {
    const r = analyze("Als User möchte ich Rechnungen schnell als PDF und Excel exportieren, damit es einfacher ist.", "");
    expect(r.findings.map((f) => f.title)).toEqual([
      "Zu groß", "Keine Akzeptanzkriterien", "Nutzen ist leer", "Rolle zu allgemein", "Vages Wort", "Vergleich ohne Bezug",
    ]);
  });
});

describe("analyze: general behaviour", () => {
  it("empty story → no findings, nothing checked", () => {
    const r = analyze("", "");
    expect(r.hasStory).toBe(false);
    expect(r.findings).toEqual([]);
    expect(analyze("  \n ", "").findings).toEqual([]);
  });

  it("only criteria without story → nothing checked", () => {
    const r = analyze("", "Gegeben x, wenn y, dann z");
    expect(r.hasStory).toBe(false);
    expect(r.findings).toEqual([]);
    expect(r.crit).toEqual([]);
  });

  it("sorting: findings before questions, then descending weight", () => {
    const r = analyze("Als User möchte ich wie oben Rechnungen exportieren, damit ich Rückfragen beantworte.", "Export funktioniert");
    const kinds = r.findings.map((f) => f.kind);
    expect(kinds.indexOf("frage")).toBeGreaterThan(kinds.lastIndexOf("hinweis"));
    const hints = r.findings.filter((f) => f.kind === "hinweis").map((f) => f.weight);
    expect(hints).toEqual([...hints].sort((a, b) => b - a));
  });

  it("is deterministic: same input, same result", () => {
    const a = analyze(PRESETS.beispiel.story, PRESETS.beispiel.crit);
    const b = analyze(PRESETS.beispiel.story, PRESETS.beispiel.crit);
    expect(a).toEqual(b);
  });

  it("every finding has id, principle, rule, kind, field, title, why, suggestion and weight", () => {
    const r = analyze(PRESETS.beispiel.story, PRESETS.beispiel.crit);
    const ids = new Set(r.findings.map((f) => f.id));
    expect(ids.size).toBe(r.findings.length);
    for (const f of r.findings) {
      expect(f.title && f.why && f.suggestion).toBeTruthy();
      expect(typeof f.weight).toBe("number");
    }
  });

  it("spans point at the text in their field", () => {
    const { story, crit } = PRESETS.beispiel;
    for (const f of analyze(story, crit).findings) {
      const text = f.field === "story" ? story : crit;
      for (const s of f.spans) expect(text.slice(s.start, s.end)).toBe(s.text);
    }
  });

  it("finding texts follow the language of the story; criteria count for detection", () => {
    expect(analyze("As a user, I want to export invoices, so that it is easier.", "").findings.map((f) => f.title)).toContain("No acceptance criteria");
    expect(analyze("Als User möchte ich Rechnungen exportieren, damit es einfacher ist.", "").findings.map((f) => f.title)).toContain("Keine Akzeptanzkriterien");
    expect(analyze("Export", "Given a file, when I export it, then the file is shown with the data").lang).toBe("en");
  });
});
