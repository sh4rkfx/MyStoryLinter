import { ofRule, GOOD_DE, GOOD_EN } from "../../__tests__/run";

describe("rule: INVEST V – benefit", () => {
  it("benefit missing → finding (DE, EN)", () => {
    expect(ofRule("Als Sachbearbeiterin möchte ich Rechnungen exportieren.", "", "vmiss")[0].title).toBe("Nutzen fehlt");
    expect(ofRule("As a clerk, I want to export invoices.", "", "vmiss")[0].title).toBe("Benefit missing");
  });
  it("empty benefit → finding with the benefit as span (DE)", () => {
    const [f] = ofRule("Als Sachbearbeiterin möchte ich Rechnungen exportieren, damit es einfacher ist.", "", "vempty");
    expect(f.title).toBe("Nutzen ist leer");
    expect(f.spans[0].text).toBe("es einfacher ist");
  });
  it("empty benefit → finding (EN)", () => {
    expect(ofRule("As a clerk, I want to export invoices, so that it is easier.", "", "vempty")[0].title).toBe("Benefit is empty");
  });
  it("benefit keyword without text → empty benefit finding without span", () => {
    const [f] = ofRule("Als Sachbearbeiterin möchte ich Rechnungen exportieren, damit", "", "vempty");
    expect(f.spans).toEqual([]);
  });
  it("real benefit → only the question „Ist der Nutzen echt?“ (DE, EN)", () => {
    const de = ofRule(GOOD_DE, "", "vq");
    expect(de[0].kind).toBe("frage");
    expect(de[0].title).toBe("Ist der Nutzen echt?");
    expect(ofRule(GOOD_DE, "", "vmiss")).toEqual([]);
    expect(ofRule(GOOD_DE, "", "vempty")).toEqual([]);
    expect(ofRule(GOOD_EN, "", "vq")[0].title).toBe("Is the benefit real?");
  });
});
