import { ofRule, GOOD_DE, GOOD_EN, GOOD_CRIT_DE } from "../../__tests__/run";

const sugg = (s: string, c = "") => ofRule(s, c, "big")[0]?.suggestion ?? "";

describe("rule: INVEST S – too big", () => {
  it("≥ 2× and/or in the want → finding (DE)", () => {
    expect(sugg("Als Vertriebler möchte ich Angebote anlegen und bearbeiten und löschen, damit mein Bestand aktuell bleibt.")).toContain("2× „und/oder“ im Wunsch");
  });
  it("≥ 2 formats → finding (EN)", () => {
    expect(sugg("As a clerk, I want to export invoices as PDF, CSV, so that I can share them.")).toContain("2 formats (PDF, CSV)");
  });
  it("≥ 2 channels → finding (DE)", () => {
    expect(sugg("Als Redakteurin möchte ich Artikel in der App, im Web veröffentlichen, damit Leser sie finden.")).toContain("2 Kanäle (App, Web)");
  });
  it("several roles → finding (DE, EN)", () => {
    expect(sugg("Als Admin oder Redakteur möchte ich Artikel freigeben, damit Leser sie finden.")).toContain("mehrere Rollen");
    expect(sugg("As an admin/editor, I want to approve articles, so that readers find them.")).toContain("several roles");
  });
  it("> 8 criteria → finding", () => {
    expect(sugg(GOOD_DE, Array(9).fill("x").join("\n"))).toContain("9 Kriterien");
  });
  it("finding points at the want and the principle is S", () => {
    const [f] = ofRule("Als Vertriebler möchte ich Angebote anlegen und bearbeiten und löschen, damit mein Bestand aktuell bleibt.", "", "big");
    expect(f.principle).toBe("S");
    expect(f.spans[0].text).toBe("Angebote anlegen und bearbeiten und löschen");
  });
  it("one and, one format, one channel, 8 criteria → no finding (DE, EN)", () => {
    expect(ofRule("Als Vertriebler möchte ich Angebote anlegen und bearbeiten, damit mein Bestand aktuell bleibt.", Array(8).fill(GOOD_CRIT_DE).join("\n"), "big")).toEqual([]);
    expect(ofRule(GOOD_EN, "", "big")).toEqual([]);
  });
});
