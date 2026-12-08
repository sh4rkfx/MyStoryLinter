import { ofRule, GOOD_DE, GOOD_EN, GOOD_CRIT_DE, GOOD_CRIT_EN } from "../../__tests__/run";

describe("rule: Given/When/Then", () => {
  it("criterion without all three parts → finding (DE)", () => {
    const [f] = ofRule(GOOD_DE, "Wenn ich exportiere, dann sehe ich 3 Zeilen", "gwd");
    expect(f.principle).toBe("gwd");
    expect(f.title).toBe("Ohne Ausgangslage, Auslöser, Ergebnis");
    expect(f.why).toMatch(/^1 von 1 Kriterien/);
  });
  it("criterion without all three parts → finding (EN)", () => {
    expect(ofRule(GOOD_EN, "When I export, I see 3 rows", "gwd")[0].title).toBe("No starting point, trigger, result");
  });
  it("„Angenommen … sobald … dann“ counts as Given/When/Then", () => {
    expect(ofRule(GOOD_DE, "Angenommen 3 Rechnungen, sobald ich exportiere, dann sehe ich 3 Zeilen", "gwd")).toEqual([]);
  });
  it("complete criteria → no finding; no criteria → no finding (DE, EN)", () => {
    expect(ofRule(GOOD_DE, GOOD_CRIT_DE, "gwd")).toEqual([]);
    expect(ofRule(GOOD_EN, GOOD_CRIT_EN, "gwd")).toEqual([]);
    expect(ofRule(GOOD_DE, "", "gwd")).toEqual([]);
  });
});

describe("D14 – parts in the order Given → When → Then (#31)", () => {
  it.each([
    ["Wenn ich exportiere, dann sehe ich 3 Zeilen, gegeben 3 Rechnungen.", "de"],
    ["Gegeben 3 Rechnungen, dann sehe ich 3 Zeilen, wenn ich exportiere.", "de"],
    ["When I export, given 3 invoices, then I see 3 rows.", "en"],
  ])("out of order → finding on the criterion: %s", (crit, lang) => {
    const [f] = ofRule(lang === "de" ? GOOD_DE : GOOD_EN, crit, "gwdorder");
    expect(f.principle).toBe("gwd");
    expect(f.kind).toBe("hinweis");
    expect(f.field).toBe("criteria");
    expect(f.spans[0].text).toBe(crit.replace(/\.$/, ""));
    expect(f.title).toBe(lang === "de" ? "Reihenfolge Gegeben → Wenn → Dann" : "Order Given → When → Then");
  });

  it("one finding per criterion that is out of order", () => {
    const crit = "Wenn ich exportiere, dann sehe ich 3 Zeilen, gegeben 3 Rechnungen.\n" + GOOD_CRIT_DE + "\nDann sehe ich 3 Zeilen, gegeben 3 Rechnungen, wenn ich exportiere.";
    expect(ofRule(GOOD_DE, crit, "gwdorder")).toHaveLength(2);
  });

  it("negative: right order, keywords inside words, not all three parts", () => {
    expect(ofRule(GOOD_DE, GOOD_CRIT_DE, "gwdorder")).toEqual([]);
    expect(ofRule(GOOD_EN, GOOD_CRIT_EN, "gwdorder")).toEqual([]);
    expect(ofRule(GOOD_DE, "Angenommen 3 Rechnungen, sobald ich exportiere, dann sehe ich 3 Zeilen gegebenenfalls sortiert.", "gwdorder")).toEqual([]);
    expect(ofRule(GOOD_EN, "Given 3 invoices, when I export, then I see 3 rows whenever I reload.", "gwdorder")).toEqual([]);
    expect(ofRule(GOOD_DE, "Dann sehe ich 3 Zeilen, wenn ich exportiere.", "gwdorder")).toEqual([]);
  });
});

describe("D15 – question for more than one trigger per criterion (#32)", () => {
  it("two triggers → question with the second trigger as span (DE, EN)", () => {
    const crit = "Gegeben 3 Rechnungen, wenn ich filtere und wenn ich exportiere, dann sehe ich 3 Zeilen.";
    const [f] = ofRule(GOOD_DE, crit, "gwdwhen");
    expect(f.kind).toBe("frage");
    expect(f.principle).toBe("gwd");
    expect(f.title).toBe("Mehr als ein Auslöser?");
    expect(f.spans[0].text).toBe("wenn");
    expect(f.spans[0].start).toBe(crit.indexOf("wenn ich exportiere"));
    const [e] = ofRule(GOOD_EN, "Given 3 invoices, when I filter, then I see 3 rows, when I export, then I get a file.", "gwdwhen");
    expect(e.title).toBe("More than one trigger?");
    expect(e.spans[0].text).toBe("when");
  });

  it("„sobald“ counts as a trigger; once per criterion", () => {
    const f = ofRule(GOOD_DE, "Gegeben 3 Rechnungen, wenn ich filtere, sobald ich sortiere und wenn ich exportiere, dann sehe ich 3 Zeilen.", "gwdwhen");
    expect(f).toHaveLength(1);
    expect(f[0].spans[0].text).toBe("sobald");
  });

  it("negative: one trigger, loopholes, „whenever“, keywords inside words", () => {
    expect(ofRule(GOOD_DE, GOOD_CRIT_DE, "gwdwhen")).toEqual([]);
    expect(ofRule(GOOD_EN, GOOD_CRIT_EN, "gwdwhen")).toEqual([]);
    expect(ofRule(GOOD_DE, "Gegeben 3 Rechnungen, wenn ich exportiere, dann sehe ich wenn möglich 3 Zeilen.", "gwdwhen")).toEqual([]);
    expect(ofRule(GOOD_EN, "Given 3 invoices, when I export, then I see 3 rows whenever I reload.", "gwdwhen")).toEqual([]);
  });
});
