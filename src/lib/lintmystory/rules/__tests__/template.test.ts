import { analyze } from "../..";
import { findings, ofRule, GOOD_DE, GOOD_EN, GOOD_CRIT_DE, GOOD_CRIT_EN } from "../../__tests__/run";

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

describe("D3 – leading tag, ticket key or list marker (#17)", () => {
  const PREFIXES = ["[Analytics] ", "* ", "- ", "• ", "PROJ-123: ", "PROJ-123 ", "#42 ", "#42: ", "  [Analytics] PROJ-7: - "];

  it("is ignored: same findings as without the prefix, positions shifted by its length (DE, EN)", () => {
    for (const [story, crit] of [[GOOD_DE, GOOD_CRIT_DE], [GOOD_EN, GOOD_CRIT_EN]]) {
      const plain = findings(story, crit);
      for (const pre of PREFIXES) {
        const got = findings(pre + story, crit);
        expect(got.map((f) => f.rule), pre).toEqual(plain.map((f) => f.rule));
        expect(got.flatMap((f) => f.spans.map((x) => x.start - pre.length)), pre).toEqual(plain.flatMap((f) => f.spans.map((x) => x.start)));
      }
    }
  });

  it("role, want and benefit are found; the marked role text stays in the original story", () => {
    const s = "[Analytics] Als Marketing-Analystin möchte ich Kampagnen vergleichen, damit ich Budget umschichten kann.";
    const r = analyze(s, "");
    expect(r.parsed!.role!.text).toBe("Marketing-Analystin");
    expect(s.slice(r.parsed!.role!.start, r.parsed!.role!.end)).toBe("Marketing-Analystin");
    expect(r.findings.map((f) => f.rule)).not.toContain("tpl");
  });

  it("the story's own ticket key is not reported as a reference to another story", () => {
    expect(ofRule("#42 " + GOOD_DE, GOOD_CRIT_DE, "ref")).toEqual([]);
    expect(ofRule("#42: " + GOOD_DE, GOOD_CRIT_DE, "ref")).toEqual([]);
    expect(ofRule(GOOD_DE + " Abhängig von #42.", GOOD_CRIT_DE, "ref")).toHaveLength(1);
  });

  it("negative: not a prefix – brackets, keys and dashes later in the text or without a story behind them", () => {
    expect(ofRule("Ich möchte [Analytics] Kampagnen vergleichen", "", "tpl")).toHaveLength(1);
    expect(analyze("-5 Grad sollen angezeigt werden", "")).toEqual(analyze("-5 Grad sollen angezeigt werden", "", {}));
    expect(analyze("[Analytics]", "").hasStory).toBe(true);
    expect(ofRule("[Analytics] Ich möchte Kampagnen vergleichen", "", "tpl")[0].suggestion).toMatch(/^Es fehlt: Rolle, Nutzen/);
  });
});

describe("D5 – common want and benefit variants (#20)", () => {
  const want = (s: string) => analyze(s, "").parsed!.want?.text ?? null;
  const benefit = (s: string) => analyze(s, "").parsed!.benefit?.text ?? null;

  it.each([
    "I would like to be able to", "I'd like to be able to", "I would love to", "I'd love to",
    "we want to be able to", "we need to be able to", "we would like to be able to",
  ])("EN „%s“ → want is the verb phrase, template complete", (f) => {
    const s = `As a seller, ${f} export invoices, so that I can file them.`;
    expect(want(s)).toBe("export invoices");
    expect(ofRule(s, "", "tpl")).toEqual([]);
  });

  it.each(["soll ich", "sollte ich"])("DE „%s“ → want recognised, template complete", (f) => {
    const s = `Als Verkäuferin ${f} Rechnungen exportieren können, damit ich sie ablegen kann.`;
    expect(want(s)).toBe("Rechnungen exportieren können");
    expect(ofRule(s, "", "tpl")).toEqual([]);
  });

  it("DE „sollen wir“ → want recognised", () => {
    expect(want("Als Disponenten sollen wir Touren tauschen können, damit Ausfälle abgefangen werden.")).toBe("Touren tauschen können");
  });

  it("a want formula inside the benefit clause is not the want", () => {
    expect(want("As a seller, exporting invoices would be great, so that I can file them.")).toBeNull();
    expect(want("Als Verkäuferin, damit ich ablegen kann, möchte ich Rechnungen exportieren.")).toBe("Rechnungen exportieren");
    expect(want("So that I can file them, as a seller I want to export invoices.")).toBe("export invoices");
  });

  it.each(["abzulegen", "anzuzeigen", "herunterzuladen", "aufzurufen"])("DE „, um sie %s“ → benefit found", (v) => {
    const s = `Als Verkäuferin möchte ich Rechnungen exportieren, um sie ${v}.`;
    expect(benefit(s)).toBe(`sie ${v}.`);
    expect(ofRule(s, "", "tpl")).toEqual([]);
  });

  it("negative: „um“ without „zu“ is no benefit; plain words containing „zu“ do not count", () => {
    expect(ofRule("Als Verkäuferin möchte ich um 8 Uhr Rechnungen exportieren.", "", "tpl")[0].suggestion).toContain("Es fehlt: Nutzen");
    expect(ofRule("Als Verkäuferin möchte ich Rechnungen exportieren, um Nutzungsdaten.", "", "tpl")[0].suggestion).toContain("Es fehlt: Nutzen");
  });

  it("unchanged: the canonical templates", () => {
    expect(want(GOOD_DE)).toBe(analyze(GOOD_DE, "").parsed!.want!.text);
    expect(want("As a seller, I want to export invoices, so that I can file them.")).toBe("export invoices");
    expect(want("As a seller, I am able to export invoices, so that I can file them.")).toBe("export invoices");
  });
});
