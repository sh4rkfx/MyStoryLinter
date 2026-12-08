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

describe("D12 – bare ticket numbers and Jira keys after a reference word (#28)", () => {
  const refs = (s: string, c = "") => ofRule(s, c, "ref").map((f) => f.spans[0].text);

  it.each([
    ["siehe 98059", "de"], ["vgl. 98059", "de"], ["wie in PROJ-123", "de"], ["wie bei ABC-7", "de"], ["siehe PROJ-123", "de"],
    ["see 98059", "en"], ["cf. PROJ-123", "en"], ["as in 98059", "en"],
  ])("„%s“ → dependency question", (ref, lang) => {
    const s = lang === "de" ? `${GOOD_DE} Details ${ref}.` : `${GOOD_EN} Details ${ref}.`;
    const f = ofRule(s, "", "ref");
    expect(f).toHaveLength(1);
    expect(f[0].kind).toBe("frage");
    expect(f[0].spans[0].text).toBe(ref);
  });

  it("works in the criteria field too", () => {
    expect(refs(GOOD_DE, "Gegeben die Daten wie in PROJ-123, wenn ich exportiere, dann sehe ich 3 Zeilen.")).toEqual(["wie in PROJ-123"]);
  });

  it("negative: unit or percent, fewer than 4 digits, key or number without reference word", () => {
    expect(refs(GOOD_DE + " Details siehe 2000 Zeilen.")).toEqual([]);
    expect(refs(GOOD_EN + " Details see 1000 ms.")).toEqual([]);
    expect(refs(GOOD_DE + " Details siehe 2500 %.")).toEqual([]);
    expect(refs(GOOD_DE + " Details siehe 123.")).toEqual([]);
    expect(refs(GOOD_DE + " Export in UTF-8, maximal 98059 Zeilen.")).toEqual([]);
  });
});
