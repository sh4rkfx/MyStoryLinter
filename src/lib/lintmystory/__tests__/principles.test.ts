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
