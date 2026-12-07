import { ofRule, GOOD_DE, GOOD_EN, GOOD_CRIT_DE, GOOD_CRIT_EN } from "../../__tests__/run";

describe("rule: INVEST I – references", () => {
  it.each(["nach Story 12", "wie oben", "#123", "abhängig von"])("„%s“ in the story → question (DE)", (ref) => {
    const [f] = ofRule(`Als Sachbearbeiterin möchte ich ${ref} Rechnungen exportieren, damit ich Rückfragen beantworte.`, "", "ref");
    expect(f.kind).toBe("frage");
    expect(f.principle).toBe("I");
    expect(ref.toLowerCase().startsWith(f.spans[0].text.toLowerCase())).toBe(true);
  });
  it("reference in the criteria → question in the criteria field (EN)", () => {
    const [f] = ofRule(GOOD_EN, "See above, depends on ticket 7", "ref");
    expect(f.field).toBe("criteria");
    expect(f.title).toBe("Dependency mentioned");
  });
  it("only one question per field", () => {
    expect(ofRule("Als Leiterin möchte ich wie oben und nach Story 3 planen, damit ich Zeit spare.", "", "ref")).toHaveLength(1);
  });
  it("no reference → no question (DE, EN)", () => {
    expect(ofRule(GOOD_DE, GOOD_CRIT_DE, "ref")).toEqual([]);
    expect(ofRule(GOOD_EN, GOOD_CRIT_EN, "ref")).toEqual([]);
  });
});
