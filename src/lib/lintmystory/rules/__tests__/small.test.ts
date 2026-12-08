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

describe("D4 – and/or only counts when it joins activities (#18)", () => {
  const big = (s: string) => ofRule(s, "", "big");
  const multi = (s: string) => ofRule(s, "", "multi");

  it("activities joined → finding as before (DE, EN)", () => {
    expect(sugg("Als Disponentin möchte ich Touren planen und Fahrer zuweisen und Fahrzeuge buchen, damit alles läuft.")).toContain("2× „und/oder“ im Wunsch");
    expect(sugg("As a dispatcher, I want to plan tours and assign drivers and book vehicles, so that everything runs.")).toContain("2× “and/or” in the want");
  });

  it("slash between verbs counts (DE)", () => {
    expect(sugg("Als Admin möchte ich Nutzer anlegen/bearbeiten/löschen, damit die Liste stimmt.")).toContain("2× „und/oder“ im Wunsch");
  });

  it("one activity join is enough when there are ≥ 2 conjunctions", () => {
    expect(sugg("Als Buchhalterin möchte ich Rechnungen als PDF und Excel exportieren und per Mail versenden, damit es schneller geht.")).toContain("2× „und/oder“ im Wunsch");
  });

  it("terms joined → no finding, a question instead (DE, EN)", () => {
    for (const s of [
      "Als Einkäuferin möchte ich Preise in Euro und Dollar und Franken sehen, damit ich vergleichen kann.",
      "Als Analystin möchte ich Kunden- und Lieferantendaten und Verträge durchsuchen, damit ich Risiken sehe.",
      "As a buyer, I want to see prices in euro and dollar and franc, so that I can compare.",
      "As an auditor, I want to check the report and the invoice and the receipt, so that nothing is missing.",
    ]) {
      expect(big(s), s).toEqual([]);
      const [q] = multi(s);
      expect(q.kind, s).toBe("frage");
      expect(q.principle).toBe("S");
    }
    expect(multi("Als Einkäuferin möchte ich Preise in Euro und Dollar und Franken sehen, damit ich vergleichen kann.")[0].title).toBe("Mehrere Dinge im Wunsch?");
    expect(multi("As a buyer, I want to see prices in euro and dollar and franc, so that I can compare.")[0].title).toBe("Several things in the want?");
  });

  it("„&“ and „/“ inside a word between terms do not count (R&D, Q&A, FAQ/Hilfe, km/h)", () => {
    for (const s of [
      "Als Analystin möchte ich Q&A-Einträge und FAQ/Hilfe-Seiten durchsuchen, damit ich Antworten finde.",
      "Als Fahrerin möchte ich die Geschwindigkeit in km/h und die R&D-Kennzahl sehen, damit ich planen kann.",
      "As a driver, I want to see my speed in km/h and the R&D score, so that I can plan.",
    ]) {
      expect(big(s), s).toEqual([]);
      expect(multi(s), s).toEqual([]);
    }
  });

  it("in English, „/“ and „&“ inside a word never join activities (no English verb list) – only the question remains", () => {
    const s = "As a driver, I want to see my speed in km/h and the R&D score and the range, so that I can plan.";
    expect(big(s)).toEqual([]);
    expect(multi(s)[0].why).toMatch(/^2×/);
  });

  it("no question when „Zu groß“ is reported for another reason", () => {
    const s = "Als Buchhalterin möchte ich Rechnungen und Gutschriften und Mahnungen als PDF und Excel exportieren, damit ich sie ablegen kann.";
    expect(sugg(s)).toContain("Formate");
    expect(sugg(s)).not.toContain("„und/oder“");
    expect(multi(s)).toEqual([]);
  });

  it("one conjunction → neither finding nor question", () => {
    expect(big("Als Einkäuferin möchte ich Preise in Euro und Dollar sehen, damit ich vergleichen kann.")).toEqual([]);
    expect(multi("Als Einkäuferin möchte ich Preise in Euro und Dollar sehen, damit ich vergleichen kann.")).toEqual([]);
  });
});
