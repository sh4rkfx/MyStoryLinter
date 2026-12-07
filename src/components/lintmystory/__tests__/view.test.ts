import { analyze } from "@/lib/lintmystory";
import { PRESETS } from "@/lib/lintmystory/__tests__/oracle";
import { chipStatus, chips, lead, summary } from "../view";

describe("chips", () => {
  it("no story → all ten „nicht prüfbar“", () => {
    const c = chips(analyze("", ""), "de");
    expect(c).toHaveLength(10);
    expect(c.every((x) => x.status === "na" && x.statusWord === "nicht prüfbar")).toBe(true);
  });
  it("non-story → all not checkable", () => {
    expect(chips(analyze(PRESETS.keineStory.story, ""), "de").every((x) => x.status === "na")).toBe(true);
  });
  it("status: finding > question > not checkable > met", () => {
    const r = analyze(PRESETS.ohneKriterien.story, "");
    expect(chipStatus(r, "T")).toBe("hin");
    expect(chipStatus(r, "V")).toBe("fra");
    expect(chipStatus(r, "gwd")).toBe("na");
    expect(chipStatus(r, "I")).toBe("ok");
  });
  it("labels in the UI language", () => {
    expect(chips(analyze("", ""), "en")[0].label).toBe("Story template");
  });
  it("WCAG 2.5.3 label in name: every accessible name contains the visible label", () => {
    for (const lang of ["de", "en"] as const) {
      for (const c of chips(analyze("", ""), lang)) expect(c.name.toLowerCase()).toContain(c.label.toLowerCase());
    }
    expect(chips(analyze("", ""), "de").find((c) => c.key === "sprache")!.name).toBe("Sprache – Sprachkriterien");
    expect(chips(analyze("", ""), "de").find((c) => c.key === "I")!.name).toBe("INVEST Independent");
  });
});

describe("summary and lead", () => {
  it("summary in words, no score", () => {
    expect(summary(analyze(PRESETS.beispiel.story, PRESETS.beispiel.crit), "de")).toBe("12 Hinweise, keine Fragen zur Selbstprüfung");
    expect(summary(analyze(PRESETS.gut.story, PRESETS.gut.crit), "de")).toBe("Keine Hinweise, 1 Frage zur Selbstprüfung");
    expect(summary(analyze(PRESETS.gutEn.story, PRESETS.gutEn.crit), "en")).toBe("No findings, 1 question for self-review");
  });
  it("lead names the focus", () => {
    expect(lead(analyze(PRESETS.beispiel.story, PRESETS.beispiel.crit), "de")).toBe("Zuerst schneiden: Die Story ist zu groß. Danach lohnt sich die Feinarbeit an der Sprache.");
    expect(lead(analyze(PRESETS.ohneKriterien.story, ""), "de")).toBe("Zuerst prüfbare Kriterien ergänzen. Ohne sie ist offen, wann die Story fertig ist.");
    expect(lead(analyze(PRESETS.gut.story, PRESETS.gut.crit), "de")).toBe("Keine Regel ist eindeutig verletzt. Die Fragen kann nur dein Team beantworten.");
    expect(lead(analyze("Rechnungen exportieren", ""), "de")).toBe("Zuerst die Vorlage vervollständigen. Viele weitere Prüfungen brauchen Rolle, Wunsch und Nutzen.");
  });
});
