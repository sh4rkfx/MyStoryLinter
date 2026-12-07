import { critLines, phSegs, segs } from "../marks";

describe("segs – story overlay", () => {
  it("splits text into plain and marked segments and ends with a zero-width space", () => {
    expect(segs("Als User möchte", [{ start: 4, end: 8, kind: "hinweis" }])).toEqual([
      { text: "Als " }, { text: "User", mark: "hin" }, { text: " möchte​" },
    ]);
  });
  it("question = fra, active wins", () => {
    expect(segs("ab", [{ start: 0, end: 1, kind: "frage" }])[0].mark).toBe("fra");
    expect(segs("ab", [{ start: 0, end: 1, kind: "hinweis" }, { start: 0, end: 1, kind: "hinweis", act: true }])[0].mark).toBe("act");
  });
  it("overlapping marks: the first wins", () => {
    expect(segs("abcdef", [{ start: 0, end: 4, kind: "hinweis" }, { start: 2, end: 6, kind: "frage" }]).map((x) => x.text)).toEqual(["abcd", "ef​"]);
  });
});

describe("critLines – criteria stripes", () => {
  it("numbers non-empty lines, zebra on every second, rule line below all but the last", () => {
    const l = critLines("eins\n\nzwei\ndrei", []);
    expect(l.map((x) => x.num)).toEqual(["1", "", "2", "3"]);
    expect(l.map((x) => x.zebra)).toEqual([false, false, true, false]);
    expect(l.map((x) => x.rule)).toEqual([true, true, true, false]);
  });
  it("maps field positions to line positions", () => {
    const l = critLines("eins\nzwei drei", [{ start: 10, end: 14, kind: "hinweis" }]);
    expect(l[1].segs).toEqual([{ text: "zwei " }, { text: "drei", mark: "hin" }, { text: "​" }]);
  });
});

describe("phSegs – placeholders", () => {
  it("separates [placeholders]", () => {
    expect(phSegs("Als [Rolle] möchte ich")).toEqual([{ text: "Als ", ph: false }, { text: "[Rolle]", ph: true }, { text: " möchte ich", ph: false }]);
  });
});
