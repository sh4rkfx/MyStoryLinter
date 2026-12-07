import { ofRule, GOOD_DE, GOOD_EN } from "../../__tests__/run";

describe("rule: INVEST N – UI elements in the want", () => {
  it("UI element in the want → finding with span in the story (DE)", () => {
    const s = "Als Sachbearbeiterin möchte ich einen Button zum Export, damit ich Rückfragen beantworte.";
    const [f] = ofRule(s, "", "ui");
    expect(f.principle).toBe("N");
    expect(f.title).toBe("Lösung statt Bedürfnis");
    expect(s.slice(f.spans[0].start, f.spans[0].end)).toBe("Button");
  });
  it("several UI elements → one finding each (EN)", () => {
    expect(ofRule("As a clerk, I want a dropdown and a table, so that I can choose formats.", "", "ui")).toHaveLength(2);
  });
  it("UI element in the benefit is not in the want → no finding", () => {
    expect(ofRule("Als Sachbearbeiterin möchte ich Rechnungen exportieren, damit der Button weniger genutzt wird.", "", "ui")).toEqual([]);
  });
  it("no UI element → no finding (DE, EN)", () => {
    expect(ofRule(GOOD_DE, "", "ui")).toEqual([]);
    expect(ofRule(GOOD_EN, "", "ui")).toEqual([]);
  });
});
