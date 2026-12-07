import { ofRule, GOOD_DE, GOOD_EN, GOOD_CRIT_DE, GOOD_CRIT_EN } from "../../__tests__/run";

describe("rule: story template (vorlage)", () => {
  it("complete template → no template finding (DE, EN)", () => {
    expect(ofRule(GOOD_DE, GOOD_CRIT_DE, "tpl")).toEqual([]);
    expect(ofRule(GOOD_EN, GOOD_CRIT_EN, "tpl")).toEqual([]);
  });
  it("missing role and benefit → finding with the missing parts and a pattern (DE)", () => {
    const [f] = ofRule("Ich möchte Rechnungen exportieren", "", "tpl");
    expect(f.principle).toBe("vorlage");
    expect(f.kind).toBe("hinweis");
    expect(f.title).toBe("Vorlage unvollständig");
    expect(f.suggestion).toBe("Es fehlt: Rolle, Nutzen. Muster: „Als [Rolle] möchte ich Rechnungen exportieren, damit [Nutzen].“");
  });
  it("missing benefit → finding (EN)", () => {
    const [f] = ofRule("As a clerk, I want to export invoices.", "", "tpl");
    expect(f.title).toBe("Template incomplete");
    expect(f.suggestion).toContain("Missing: benefit.");
  });
  it.each(["User", "Nutzer:in", "Kunde", "Mitarbeiter", "Team"])("generic role „%s“ → finding (DE)", (role) => {
    const f = ofRule(`Als ${role} möchte ich Rechnungen exportieren, damit ich Rückfragen beantworte.`, "", "role");
    expect(f).toHaveLength(1);
    expect(f[0].title).toBe("Rolle zu allgemein");
    expect(f[0].spans[0].text).toBe(role);
  });
  it.each(["a user", "an end user", "the customer"])("generic role „%s“ → finding (EN)", (role) => {
    expect(ofRule(`As ${role}, I want to export invoices, so that I can answer questions.`, "", "role")).toHaveLength(1);
  });
  it("specific role → no role finding (DE, EN)", () => {
    expect(ofRule(GOOD_DE, "", "role")).toEqual([]);
    expect(ofRule(GOOD_EN, "", "role")).toEqual([]);
  });
});
