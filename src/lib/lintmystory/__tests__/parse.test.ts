import { firstBenefit, isEmptyBenefit, parseCriteria, parseStory, verb3sg } from "../parse";

describe("parseStory – template", () => {
  it("recognises role, want and benefit (DE)", () => {
    const p = parseStory("Als Sachbearbeiterin möchte ich Rechnungen exportieren, damit ich sie weiterleiten kann.");
    expect(p.role?.text).toBe("Sachbearbeiterin");
    expect(p.want?.text).toBe("Rechnungen exportieren");
    expect(p.benefit?.text).toBe("ich sie weiterleiten kann");
    expect(p.benefitKw).toBe("damit");
    expect(p.wantForm).toBe("plain");
  });
  it("recognises role, want and benefit (EN) and drops „to“", () => {
    const p = parseStory("As a clerk, I want to export invoices, so that I can forward them.");
    expect(p.role?.text).toBe("a clerk");
    expect(p.want?.text).toBe("export invoices");
    expect(p.benefit?.text).toBe("I can forward them");
    expect(p.wantForm).toBe("plain");
  });
  it.each([
    ["Als Leiterin muss ich Berichte freigeben, damit sie gelten.", "Berichte freigeben"],
    ["Als Leiterin hätte ich gern eine Übersicht, damit ich plane.", "eine Übersicht"],
    ["As a lead, I have to approve reports, so that they apply.", "approve reports"],
    ["As a lead, I should be able to approve reports, so that they apply.", "approve reports"],
  ])("recognises want formulas: %s", (s, want) => {
    expect(parseStory(s).want?.text).toBe(want);
  });
  it("„dass“ after the want formula → wantForm dass", () => {
    expect(parseStory("Als Leiterin möchte ich, dass Berichte freigegeben werden, damit sie gelten.").wantForm).toBe("dass");
  });
  it("EN want without „to“ → wantForm subj", () => {
    expect(parseStory("As a lead, I want reports approved, so that they apply.").wantForm).toBe("subj");
  });
  it("no template → no role, no want", () => {
    const p = parseStory("Rechnungen exportieren");
    expect(p.role).toBeNull();
    expect(p.want).toBeNull();
  });
});

describe("parseStory – free phrasings", () => {
  it("„Wir wollen, dass …“", () => {
    const p = parseStory("Wir wollen, dass die Rate richtig berechnet wird.");
    expect(p.role).toBeNull();
    expect(p.wantOut).toBe("dass die Rate richtig berechnet wird");
    expect(p.wantForm).toBe("dass");
  });
  it("„Die Rate soll … werden“ → „dass die Rate … wird“", () => {
    const p = parseStory("Die Rate soll richtig berechnet werden.");
    expect(p.wantOut).toBe("dass die Rate richtig berechnet wird");
    expect(p.wantForm).toBe("dass");
    expect(p.transformed).toBe(true);
  });
  it("plural „sollen“ keeps the infinitive", () => {
    expect(parseStory("Die Berichte sollen gedruckt werden.").wantOut).toBe("dass die Berichte gedruckt werden");
  });
  it("„Es soll möglich sein, … zu …“", () => {
    const p = parseStory("Es soll möglich sein, Rechnungen zu exportieren.");
    expect(p.wantOut).toBe("Rechnungen exportieren");
    expect(p.transformed).toBe(true);
  });
  it("„It should be possible to …“", () => {
    expect(parseStory("It should be possible to export invoices.").wantOut).toBe("export invoices");
  });
  it("„Users should be able to …“", () => {
    const p = parseStory("Users should be able to reset passwords.");
    expect(p.wantOut).toBe("users to be able to reset passwords");
    expect(p.wantForm).toBe("subj");
    expect(p.clause).toBe("users should be able to reset passwords");
  });
});

describe("verb3sg", () => {
  it.each([
    ["herunterladen", "herunterlädt"],
    ["berechnen", "berechnet"],
    ["bearbeiten", "bearbeitet"],
    ["werden", "wird"],
    ["sehen", "sieht"],
    ["ändern", "ändert"],
    ["sammeln", "sammelt"],
    ["speichern", "speichert"],
    ["öffnen", "öffnet"],
    ["exportieren", "exportiert"],
  ])("%s → %s", (inf, out) => {
    expect(verb3sg(inf)).toBe(out);
  });
  it("plural stays infinitive", () => {
    expect(verb3sg("herunterladen", true)).toBe("herunterladen");
  });
});

describe("benefit formulas", () => {
  it.each([
    ["…, damit ich plane", "damit"],
    ["…, sodass ich plane", "sodass"],
    ["…, um Zeit zu sparen", "um"],
    ["…, weil es dringend ist", "weil"],
    ["…, so that I can plan", "so that"],
    ["…, so I can plan", "so"],
    ["…, because it is urgent", "because"],
    ["…, which lets me plan", "which lets me"],
  ])("%s → %s", (s, kw) => {
    expect(firstBenefit(s)?.text.toLowerCase()).toBe(kw);
  });
  it("„um“ without „zu“ is no benefit", () => {
    expect(firstBenefit("Termine um 9 Uhr")).toBeNull();
  });
  it("empty benefit = no content word after stop words", () => {
    expect(isEmptyBenefit("es einfacher ist")).toBe(true);
    expect(isEmptyBenefit("it is easier")).toBe(true);
    expect(isEmptyBenefit("ich Rückfragen am selben Tag beantworte")).toBe(false);
  });
});

describe("parseCriteria", () => {
  it("one span per non-empty line, list markers removed, positions in the field", () => {
    const c = "- erste\n\n2. zweite \n* dritte";
    expect(parseCriteria(c)).toEqual([
      { start: 2, end: 7, text: "erste" },
      { start: 12, end: 18, text: "zweite" },
      { start: 22, end: 28, text: "dritte" },
    ]);
  });
  it("empty input → no criteria", () => {
    expect(parseCriteria("")).toEqual([]);
    expect(parseCriteria("\n  \n")).toEqual([]);
  });
});
