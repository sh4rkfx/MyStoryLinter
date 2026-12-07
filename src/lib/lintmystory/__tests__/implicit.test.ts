import { analyze } from "..";
import { PRESETS } from "./oracle";

const imp = (s: string, c = "") => analyze(s, c).implicit;

describe("implicit acceptance criteria", () => {
  it("gut: none – everything is covered by observable criteria", () => {
    expect(imp(PRESETS.gut.story, PRESETS.gut.crit)).toEqual([]);
    expect(imp(PRESETS.gutEn.story, PRESETS.gutEn.crit)).toEqual([]);
  });

  it("ohneKriterien: one PDF criterion", () => {
    expect(imp(PRESETS.ohneKriterien.story, "")).toEqual([
      { text: "Gegeben [Ausgangslage], wenn ich offene Rechnungen eines Kunden als PDF herunterlade, dann erhalte ich eine PDF-Datei mit [Inhalt].", from: "PDF" },
    ]);
  });

  it("formats: one criterion per format (DE, EN)", () => {
    const de = imp(PRESETS.beispiel.story, PRESETS.beispiel.crit);
    expect(de.filter((x) => x.from === "PDF" || x.from === "Excel")).toHaveLength(2);
    expect(imp(PRESETS.beispielEn.story, PRESETS.beispielEn.crit)[1].text).toBe("Given [starting point], when I export invoices as Excel, then I receive an Excel file with [content].");
  });

  it("channel e-mail: „E-Mail an [Empfänger]“", () => {
    expect(imp(PRESETS.beispiel.story, PRESETS.beispiel.crit).find((x) => x.from === "Mail")?.text)
      .toBe("Gegeben [Ausgangslage], wenn ich Rechnungen per Mail versende, dann erhält [Empfänger] eine E-Mail mit [Inhalt].");
  });

  it("other channel: observable result in the channel", () => {
    expect(imp("Als Redakteurin möchte ich Artikel in der App veröffentlichen, damit Leser sie finden.")[0].text)
      .toBe("Gegeben [Ausgangslage], wenn ich Artikel in der App veröffentliche, dann [beobachtbares Ergebnis in „App“].");
  });

  it("speed word: „nach höchstens [n] Sekunden“ – unless a criterion already names a time", () => {
    expect(imp("Als Ärztin möchte ich Befunde schnell öffnen, damit ich entscheide.").map((x) => x.text))
      .toContain("Gegeben [Ausgangslage], wenn ich Befunde öffne, dann ist der Vorgang nach höchstens [n] Sekunden abgeschlossen.");
    expect(imp("Als Ärztin möchte ich Befunde schnell öffnen, damit ich entscheide.", "Gegeben ein Befund, wenn ich ihn öffne, dann wird er nach 2 Sekunden angezeigt").some((x) => x.from === "schnell")).toBe(false);
  });

  it("usability word: steps without help", () => {
    expect(imp("As a doctor, I want to open reports easily, so that I can decide.").map((x) => x.text))
      .toContain("Given [a person without training], when they want to open reports, then they succeed in at most [n] steps without help.");
  });

  it("correctness word: „entspricht [Referenzwert]“", () => {
    expect(imp("Wir wollen, dass die Rate richtig berechnet wird.").map((x) => x.text))
      .toContain("Gegeben [Referenzfall mit bekanntem Ergebnis], wenn [Auslöser], dann entspricht das Ergebnis [Referenzwert] mit einer Abweichung von höchstens [n].");
  });

  it("rule word: criterion for the case the rule does not apply", () => {
    expect(imp("Als Leiter möchte ich Freigaben erteilen, nur wenn zwei Personen zustimmen, damit Missbrauch verhindert wird.").map((x) => x.text))
      .toContain("Gegeben „nur wenn zwei Personen zustimmen“ trifft nicht zu, wenn [Auslöser], dann [beobachtbare Reaktion des Systems].");
  });

  it("free want: a criterion that proves the clause", () => {
    expect(imp("Wir wollen, dass die Rate richtig berechnet wird.")[0])
      .toEqual({ text: "Gegeben [Ausgangslage], wenn [Auslöser], dann ist nachweisbar, dass die Rate richtig berechnet wird.", from: "dass die Rate richtig berechnet wird" });
  });

  it("work step: generic action criterion", () => {
    expect(imp("Als Disponent möchte ich Touren planen, damit Leerfahrten sinken.")).toEqual([
      { text: "Gegeben [Ausgangslage], wenn ich Touren plane, dann [beobachtbares Ergebnis].", from: "Touren planen" },
    ]);
  });

  it("no want → nothing derived", () => {
    expect(imp("Rechnungen als PDF")).toEqual([]);
  });
});

describe("D2 – German want without a verb (#14)", () => {
  const GOAL = (w: string) => `Gegeben [Ausgangslage], wenn [Auslöser], dann [beobachtbares Ergebnis] – Ziel: „${w}“.`;

  it("noun-phrase want → goal form, never „wenn ich <noun phrase>“", () => {
    expect(imp("Ich will einen roten Button!")).toEqual([{ text: GOAL("einen roten Button"), from: "einen roten Button" }]);
    expect(imp("Als Kundin möchte ich einen Export, damit ich Zeit spare.")).toEqual([{ text: GOAL("einen Export"), from: "einen Export" }]);
  });

  it("want ending in a verb is unchanged", () => {
    expect(imp("Als Kundin möchte ich Rechnungen exportieren, damit ich Zeit spare.")).toEqual([
      { text: "Gegeben [Ausgangslage], wenn ich Rechnungen exportiere, dann [beobachtbares Ergebnis].", from: "Rechnungen exportieren" },
    ]);
  });

  it("own criteria entered → no derived goal line (they are rewritten already)", () => {
    expect(imp("Ich will einen roten Button!", "Der Button soll rot sein")).toEqual([]);
    const r = analyze("Ich will einen roten Button!", "Der Button soll rot sein");
    expect(r.improved!.implicit).toEqual([]);
    expect(r.improved!.plain).not.toMatch(/wenn ich einen roten Button/);
  });

  it("verb want with own criteria still derives its action criterion", () => {
    expect(imp("Als Disponent möchte ich Touren planen, damit Leerfahrten sinken.", "Touren werden geplant")).toEqual([
      { text: "Gegeben [Ausgangslage], wenn ich Touren plane, dann [beobachtbares Ergebnis].", from: "Touren planen" },
    ]);
  });

  it("formats and speed words without a verb are unaffected", () => {
    expect(imp("Als Kundin möchte ich Rechnungen als PDF, damit ich sie ablegen kann.").map((x) => x.from)).toEqual(["PDF"]);
  });

  it("English is unchanged (goal form already exists)", () => {
    expect(imp("I want a red button!")).toEqual([
      { text: "Given [starting point], when [trigger], then [observable result] – goal: “a red button”.", from: "a red button" },
    ]);
  });
});
