import { analyze, ticketType } from "..";
import { PRESETS } from "./oracle";
import { PRINCIPLE_KEYS } from "../types";

describe("non-story detection", () => {
  it("keineStory preset → bug report, no findings", () => {
    const r = analyze(PRESETS.keineStory.story, PRESETS.keineStory.crit);
    expect(r.nonStory).toEqual({ type: "bug", signal: "Fehler" });
    expect(r.findings).toEqual([]);
  });
  it.each([
    ["Bug: login broken", "bug", "Bug"],
    ["Login\nSteps to reproduce: open page", "bug", "Steps to reproduce"],
    ["Export\nErwartetes Verhalten: Datei", "bug", "Erwartetes Verhalten"],
    ["NullPointer in the stack trace", "bug", "NullPointer"],
    ["Task: update dependencies", "task", "Task"],
    ["Refactor the invoice module", "task", "Refactor"],
    ["Aufgabe – Pipeline einrichten", "task", "Aufgabe"],
  ])("%s → %s", (s, type, signal) => {
    expect(ticketType(s, "")).toEqual({ type, signal });
  });
  it("weak bug signals count only from two", () => {
    expect(ticketType("Export funktioniert nicht", "")).toBeNull();
    expect(ticketType("Export funktioniert nicht und stürzt ab", "")).toEqual({ type: "bug", signal: "funktioniert nicht" });
  });
  it("only when no template is recognised", () => {
    expect(analyze("Als Admin möchte ich Fehler: Logs sehen, damit ich reagiere.", "").nonStory).toBeUndefined();
    expect(analyze("Refactor: Als Admin möchte ich Logs sehen", "").nonStory).toBeUndefined();
  });
  it("force: checks as a story anyway", () => {
    const r = analyze(PRESETS.keineStory.story, "", { force: true });
    expect(r.nonStory).toBeUndefined();
    expect(r.findings.length).toBeGreaterThan(0);
  });
  it("ten principles exist for the „not checkable“ chips", () => {
    expect(PRINCIPLE_KEYS).toEqual(["vorlage", "I", "N", "V", "E", "S", "T", "iso", "sprache", "gwd"]);
  });
});
