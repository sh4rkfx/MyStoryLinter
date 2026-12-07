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
