import { analyze } from "..";
import { PRESETS } from "./oracle";
import { GOOD_DE } from "./run";

const hits = (s: string, c = "") => analyze(s, c).spidr.filter((t) => t.hit).map((t) => t.k).join("");

describe("SPIDR", () => {
  it("only when the story is „too big“", () => {
    expect(analyze(GOOD_DE, "").spidr).toEqual([]);
    expect(analyze(PRESETS.beispiel.story, PRESETS.beispiel.crit).spidr).toHaveLength(5);
  });

  it("beispiel: signals for Paths, Interfaces, Data", () => {
    expect(hits(PRESETS.beispiel.story, PRESETS.beispiel.crit)).toBe("PID");
    expect(hits(PRESETS.beispielEn.story, PRESETS.beispielEn.crit)).toBe("PID");
  });

  it("returns all five techniques in order with idea and example", () => {
    const t = analyze(PRESETS.beispiel.story, PRESETS.beispiel.crit).spidr;
    expect(t.map((x) => x.name)).toEqual(["Spike", "Paths", "Interfaces", "Data", "Rules"]);
    for (const x of t) expect(x.idea && x.example).toBeTruthy();
    expect(t[0]).toMatchObject({ hit: false, signal: "", slices: [] });
  });

  it("Paths: one slice per work step, written as a story (DE)", () => {
    const p = analyze(PRESETS.beispiel.story, PRESETS.beispiel.crit).spidr[1];
    expect(p.signal).toBe("„exportieren … versenden“ → Paths");
    expect(p.slices).toEqual([
      "Als User möchte ich Rechnungen schnell als PDF und Excel exportieren.",
      "Als User möchte ich Rechnungen per Mail versenden.",
    ]);
  });

  it("Data: one slice per format plus the remaining formats (DE)", () => {
    const d = analyze(PRESETS.beispiel.story, PRESETS.beispiel.crit).spidr[3];
    expect(d.signal).toBe("„PDF, Excel, CSV“ → Data");
    expect(d.slices).toEqual([
      "Als User möchte ich Rechnungen schnell als PDF exportieren.",
      "Als User möchte ich Rechnungen schnell als Excel exportieren.",
      "Weitere Formate (CSV) als eigene Stories.",
    ]);
  });

  it("Interfaces: one channel first (EN)", () => {
    const i = analyze(PRESETS.beispielEn.story, PRESETS.beispielEn.crit).spidr[2];
    expect(i.signal).toBe("“email” → Interfaces");
    expect(i.slices).toEqual(["Ship without the “email” channel first.", "The “email” channel becomes its own story."]);
  });

  it("Spike: open points or research words", () => {
    expect(hits("Als Prüferin möchte ich Belege anlegen und prüfen und evaluieren, damit wir entscheiden können.")).toContain("S");
    expect(hits("As an auditor, I want to create and check and investigate receipts (TBD), so that we can decide.")).toContain("S");
  });

  it("Rules: rule words such as „nur wenn“, „at least“", () => {
    const r = analyze("Als Leiterin möchte ich Freigaben erteilen und prüfen und ablehnen, nur wenn zwei Personen zustimmen, damit Missbrauch verhindert wird.", "").spidr[4];
    expect(r.hit).toBe(true);
    expect(r.signal).toBe("„nur wenn“ → Rules");
  });
});
