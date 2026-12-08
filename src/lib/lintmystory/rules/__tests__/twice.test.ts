import { ofRule, GOOD_DE, GOOD_EN } from "../../__tests__/run";

describe("D11 – story template twice in one text (#27)", () => {
  it("two stories in one text → finding with the second want formula as span (DE, EN)", () => {
    const [f] = ofRule("Als Sachbearbeiterin möchte ich Rechnungen exportieren, damit ich sie ablege. Als Leiterin möchte ich Berichte sehen, damit ich plane.", "", "twice");
    expect(f.spans[0].text).toBe("möchte ich");
    expect(f.spans[0].start).toBeGreaterThan(60);
    expect(f.title).toBe("Zwei Stories in einem Text");
    expect(f.principle).toBe("S");
    expect(f.kind).toBe("hinweis");
    expect(f.suggestion).toBe("Teile den Text in zwei Stories – ab „möchte ich“.");
    const [e] = ofRule("As a clerk, I want to export invoices, so that I can file them. As a manager, I want to see reports, so that I can plan.", "", "twice");
    expect(e.spans[0].text).toBe("I want to");
    expect(e.title).toBe("Two stories in one text");
  });

  it("a second wish in the same text → finding (DE, EN)", () => {
    expect(ofRule("Als Sachbearbeiterin möchte ich Rechnungen exportieren. Außerdem möchte ich sie mailen, damit ich Zeit spare.", "", "twice")).toHaveLength(1);
    expect(ofRule("As a clerk, I want to export invoices and I want to email them, so that I save time.", "", "twice")).toHaveLength(1);
  });

  it("a want formula after the benefit counts only in a new sentence", () => {
    expect(ofRule("Als Sachbearbeiterin möchte ich Rechnungen exportieren, damit ich sie ablege, und so kann ich schneller antworten.", "", "twice")).toEqual([]);
    expect(ofRule("As a clerk, I want to export invoices, so that I can file them and I can answer faster.", "", "twice")).toEqual([]);
  });

  it("negative: one story, „I want to be able to“ once", () => {
    expect(ofRule(GOOD_DE, "", "twice")).toEqual([]);
    expect(ofRule(GOOD_EN, "", "twice")).toEqual([]);
    expect(ofRule("As a clerk, I want to be able to export invoices, so that I can file them.", "", "twice")).toEqual([]);
  });
});
