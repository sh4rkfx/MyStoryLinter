import { analyze } from "..";
import { PRESETS } from "./oracle";

const improved = (s: string, c = "") => analyze(s, c).improved!;

describe("improved version", () => {
  it("„Wir wollen, dass die Rate richtig berechnet wird.“", () => {
    expect(improved("Wir wollen, dass die Rate richtig berechnet wird.").story)
      .toBe("Als [Rolle] möchte ich, dass die Rate richtig [messbar machen] berechnet wird, damit [Nutzen für die Rolle benennen].");
  });

  it("„Die Rate soll richtig berechnet werden.“ becomes a grammatical „dass“ clause", () => {
    expect(improved("Die Rate soll richtig berechnet werden.").story)
      .toBe("Als [Rolle] möchte ich, dass die Rate richtig berechnet wird, damit [Nutzen für die Rolle benennen].");
  });

  it("generic role → [konkrete Rolle]; empty benefit → placeholder; smells get tags", () => {
    expect(improved(PRESETS.beispiel.story, PRESETS.beispiel.crit).story)
      .toBe("Als [konkrete Rolle] möchte ich Rechnungen schnell [messbar machen] als PDF und Excel exportieren und per Mail versenden, damit [Nutzen für die Rolle benennen].");
    expect(improved(PRESETS.beispielEn.story, PRESETS.beispielEn.crit).story)
      .toBe("As [specific role], I want to quickly [make measurable] export invoices as PDF and Excel and send them by email, so that [name the benefit for the role].");
  });

  it("criteria without observable result or G/W/T are replaced by the pattern with the old text", () => {
    expect(improved(PRESETS.beispiel.story, PRESETS.beispiel.crit).crit[0])
      .toBe("Gegeben [Ausgangslage], wenn [Auslöser], dann [beobachtbares Ergebnis] – bisher: „Export funktioniert“");
  });

  it("keeps the original benefit keyword", () => {
    expect(improved("Als Disponent möchte ich Touren planen, um Leerfahrten zu vermeiden.").story).toContain(", um Leerfahrten zu vermeiden.");
    expect(improved("Als Disponent möchte ich Touren planen, weil Leerfahrten teuer sind.").story).toContain(", weil Leerfahrten teuer sind.");
    expect(improved("As a clerk, I want to download invoices, because customers ask.").story).toContain(", because customers ask.");
    expect(improved("As a clerk, I want to download invoices, which lets me answer questions.").story).toContain(", so that I can answer questions.");
  });

  it("good story: unchanged, no implicit criteria", () => {
    const r = improved(PRESETS.gut.story, PRESETS.gut.crit);
    expect(r.changed).toBe(false);
    expect(r.implicit).toEqual([]);
    expect(r.story).toBe(PRESETS.gut.story);
  });

  it("no criteria and nothing derived → one G/W/T pattern line", () => {
    expect(improved("Als Disponent möchte ich, dass Touren geplant sind, damit Leerfahrten sinken.", "Gegeben 3 Touren, wenn ich plane, dann sehe ich 3 Touren").crit)
      .toEqual(["Gegeben 3 Touren, wenn ich plane, dann sehe ich 3 Touren"]);
  });

  it("plain text for copying contains story, criteria and derived criteria with origin", () => {
    const plain = improved(PRESETS.ohneKriterien.story, "").plain;
    expect(plain).toBe([
      PRESETS.ohneKriterien.story,
      "",
      "Akzeptanzkriterien:",
      "",
      "",
      "Aus der Story abgeleitet:",
      "- Gegeben [Ausgangslage], wenn ich offene Rechnungen eines Kunden als PDF herunterlade, dann erhalte ich eine PDF-Datei mit [Inhalt]. (abgeleitet aus „PDF“)",
    ].join("\n"));
  });

  it("only placeholders in square brackets are added (no new content invented)", () => {
    const r = improved(PRESETS.beispiel.story, PRESETS.beispiel.crit);
    const added = r.story.replace(/\[[^\]]+\]/g, "").split(/\s+/);
    for (const w of added) expect(PRESETS.beispiel.story + " Als möchte ich, damit").toContain(w.replace(/[.,]$/, ""));
  });
});
