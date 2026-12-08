import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { PRINCIPLES } from "../principles";

const src = readFileSync(resolve(process.cwd(), "src/lib/lintmystory/principles.ts"), "utf8").split("\n");

/** The line directly above each occurrence must carry the marker. */
function markedAbove(needle: string): boolean[] {
  return src.flatMap((line, i) => (line.includes(needle) ? [src[i - 1].includes("TODO: verify")] : []));
}

describe("principles – sources", () => {
  it("12 cards per language", () => {
    expect(PRINCIPLES.de).toHaveLength(12);
    expect(PRINCIPLES.en).toHaveLength(12);
  });
  it("unverified ISO sections 5.2.5 and 5.2.7 carry „TODO: verify“ (DE and EN)", () => {
    for (const section of ["5.2.5", "5.2.7"]) {
      const marks = markedAbove(section);
      expect(marks.length, section).toBe(2);
      expect(marks.every(Boolean), section).toBe(true);
    }
  });
  it("INVEST links to the canonical, verified URL without a marker (#16)", () => {
    expect(markedAbove("https://xp123.com/invest-in-good-stories-and-smart-tasks/")).toEqual([false]);
    expect(src.join("\n")).not.toContain("?p=67");
    const inv = PRINCIPLES.de.find((p) => p.code.startsWith("INVEST"));
    expect(inv?.url).toBe("https://xp123.com/invest-in-good-stories-and-smart-tasks/");
  });
});

describe("principles – checks match the rules (#30)", () => {
  const checks = (lang: "de" | "en", code: string) => PRINCIPLES[lang].find((p) => p.code === code)!.checks.join(" | ");

  it("Vorlage/Template: brackets, notes and solution details", () => {
    expect(checks("de", "VORLAGE")).toContain("Keine Klammern, Notizen oder Lösungsdetails in der Story → Hinweis");
    expect(checks("en", "TEMPLATE")).toContain("No brackets, notes or solution details in the story → finding");
  });

  it("INVEST I: bare ticket keys among the references", () => {
    expect(checks("de", "INVEST · I")).toContain("„siehe PROJ-123“");
    expect(checks("en", "INVEST · I")).toContain("“see PROJ-123”");
  });

  it("INVEST S: and/or only for activities, otherwise a question; two stories in one text", () => {
    expect(checks("de", "INVEST · S")).toContain("Mehrere „und/oder“, die Tätigkeiten verbinden – verbinden sie nur Begriffe: Frage");
    expect(checks("de", "INVEST · S")).toContain("Zwei Stories in einem Text");
    expect(checks("de", "INVEST · S")).not.toContain("Mehrere „und/oder“ im Wunsch");
    expect(checks("en", "INVEST · S")).toContain("Several “and/or” that join activities – if they only join terms: question");
    expect(checks("en", "INVEST · S")).toContain("Two stories in one text");
  });

  it("INVEST T: duplicated criteria", () => {
    expect(checks("de", "INVEST · T")).toContain("Doppelte Kriterien → Hinweis");
    expect(checks("en", "INVEST · T")).toContain("Duplicated criteria → finding");
  });

  it("Sprache/Language: weighting of superlatives, comparisons, negations and pronouns", () => {
    const de = checks("de", "SPRACHE");
    expect(de).toContain("Superlative und Pauschalaussagen (als Frage)");
    expect(de).toContain("Vergleiche ohne Bezug (nicht mit Zahl oder in einer Bedingung)");
    expect(de).toContain("Verneinungen (nicht in einer Bedingung)");
    expect(de).toContain("unklare Pronomen am Satzanfang (nicht „Es gibt …“)");
    const en = checks("en", "LANGUAGE");
    expect(en).toContain("superlatives and sweeping claims (as a question)");
    expect(en).toContain("comparisons without reference (not with a number or in a condition)");
    expect(en).toContain("negations (not in a condition)");
  });
});

describe("principles – G/W/D card lists the Prio-3 checks (#31, #32)", () => {
  const checks = (lang: "de" | "en", code: string) => PRINCIPLES[lang].find((p) => p.code === code)!.checks.join(" | ");
  it("order Given → When → Then (#31)", () => {
    expect(checks("de", "G/W/D")).toContain("Reihenfolge Gegeben → Wenn → Dann");
    expect(checks("en", "G/W/T")).toContain("order Given → When → Then");
  });
  it("more than one trigger as a question (#32)", () => {
    expect(checks("de", "G/W/D")).toContain("mehr als ein „Wenn“ → Frage zur Selbstprüfung");
    expect(checks("en", "G/W/T")).toContain("more than one “when” → question for self-review");
  });
});
