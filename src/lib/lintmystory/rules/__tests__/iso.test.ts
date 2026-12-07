import { ofRule, GOOD_DE, GOOD_EN, GOOD_CRIT_DE, GOOD_CRIT_EN } from "../../__tests__/run";

describe("rule: ISO 29148 – singular", () => {
  it("≥ 2 conjunctions in one criterion → finding (DE)", () => {
    const [f] = ofRule(GOOD_DE, "Gegeben 3 Rechnungen und 2 Kunden, wenn ich exportiere, dann sehe ich PDF oder CSV", "sing");
    expect(f.principle).toBe("iso");
    expect(f.suggestion).toBe("Teile das Kriterium an „und“, „oder“ in einzelne Zeilen.");
  });
  it("≥ 2 conjunctions in one criterion → finding (EN)", () => {
    expect(ofRule(GOOD_EN, "Given 3 invoices and 2 customers, when I export, then I also see 3 files", "sing")).toHaveLength(1);
  });
  it("one conjunction → no finding (DE, EN)", () => {
    expect(ofRule(GOOD_DE, "Gegeben 3 Rechnungen und 2 Kunden, wenn ich exportiere, dann sehe ich 5 Zeilen", "sing")).toEqual([]);
    expect(ofRule(GOOD_EN, GOOD_CRIT_EN, "sing")).toEqual([]);
  });
});

describe("rule: ISO 29148 – appropriate (implementation details)", () => {
  it("implementation detail → finding with span in the criteria field (DE)", () => {
    const c = "Gegeben 3 Rechnungen, wenn ich exportiere, dann stehen 3 Zeilen in der Datenbank";
    const [f] = ofRule(GOOD_DE, c, "impl");
    expect(f.title).toBe("Implementierungsdetail");
    expect(c.slice(f.spans[0].start, f.spans[0].end)).toBe("Datenbank");
  });
  it("UI element or API in a criterion → finding (EN)", () => {
    expect(ofRule(GOOD_EN, "Given 3 invoices, when I click the button, then the API returns 3 rows", "impl")).toHaveLength(2);
  });
  it("no implementation detail → no finding (DE, EN)", () => {
    expect(ofRule(GOOD_DE, GOOD_CRIT_DE, "impl")).toEqual([]);
    expect(ofRule(GOOD_EN, GOOD_CRIT_EN, "impl")).toEqual([]);
  });
});
