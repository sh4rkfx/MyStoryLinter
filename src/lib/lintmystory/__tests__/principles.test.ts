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
  it("the unverified INVEST link carries „TODO: verify“", () => {
    expect(markedAbove("https://xp123.com/?p=67")).toEqual([true]);
  });
});
