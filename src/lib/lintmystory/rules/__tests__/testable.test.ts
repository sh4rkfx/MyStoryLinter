import { ofRule, GOOD_DE, GOOD_EN, GOOD_CRIT_DE, GOOD_CRIT_EN } from "../../__tests__/run";

describe("rule: INVEST T – testable", () => {
  it("no criteria → finding in the criteria field (DE, EN)", () => {
    const [f] = ofRule(GOOD_DE, "", "nocrit");
    expect(f.title).toBe("Keine Akzeptanzkriterien");
    expect(f.field).toBe("criteria");
    expect(ofRule(GOOD_EN, "", "nocrit")[0].title).toBe("No acceptance criteria");
  });
  it("criteria without observable result → one finding listing them (DE)", () => {
    const [f] = ofRule(GOOD_DE, "Export funktioniert\n" + GOOD_CRIT_DE + "\nEs soll intuitiv sein", "obs");
    expect(f.title).toBe("Kriterien nicht prüfbar");
    expect(f.why).toMatch(/^2 von 3 Kriterien/);
    expect(f.spans.map((s) => s.text)).toEqual(["Export funktioniert", "Es soll intuitiv sein"]);
  });
  it("criterion without observable result → finding (EN)", () => {
    expect(ofRule(GOOD_EN, "Export works", "obs")[0].why).toMatch(/^1 of 1 criteria/);
  });
  it("observable criteria → no finding (DE, EN)", () => {
    expect(ofRule(GOOD_DE, GOOD_CRIT_DE, "obs")).toEqual([]);
    expect(ofRule(GOOD_DE, GOOD_CRIT_DE, "nocrit")).toEqual([]);
    expect(ofRule(GOOD_EN, GOOD_CRIT_EN, "obs")).toEqual([]);
  });
});
