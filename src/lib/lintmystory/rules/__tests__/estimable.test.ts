import { ofRule, GOOD_DE, GOOD_EN, GOOD_CRIT_DE, GOOD_CRIT_EN } from "../../__tests__/run";

describe("rule: INVEST E – open points", () => {
  it.each(["noch zu klären", "TBD", "unklar"])("„%s“ → finding (DE)", (w) => {
    const [f] = ofRule(`Als Sachbearbeiterin möchte ich Rechnungen (${w}) exportieren, damit ich Rückfragen beantworte.`, "", "unclear");
    expect(f.principle).toBe("E");
    expect(f.spans[0].text.toLowerCase()).toBe(w.toLowerCase());
  });
  it("question mark in the criteria → finding in the criteria field (EN)", () => {
    const [f] = ofRule(GOOD_EN, "Which formats?", "unclear");
    expect(f.field).toBe("criteria");
    expect(f.title).toBe("Still open");
  });
  it("„to be defined“ → finding (EN)", () => {
    expect(ofRule("As a clerk, I want to export invoices (to be defined), so that I can answer questions.", "", "unclear")).toHaveLength(1);
  });
  it("nothing open → no finding (DE, EN)", () => {
    expect(ofRule(GOOD_DE, GOOD_CRIT_DE, "unclear")).toEqual([]);
    expect(ofRule(GOOD_EN, GOOD_CRIT_EN, "unclear")).toEqual([]);
  });
});
