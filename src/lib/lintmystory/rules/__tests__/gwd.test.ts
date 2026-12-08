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
