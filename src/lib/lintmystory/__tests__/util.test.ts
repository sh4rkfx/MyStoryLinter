import { all, trimSpan, uniq, wre } from "../util";

describe("wre – Unicode word boundaries", () => {
  it("matches whole words with umlauts", () => {
    expect(all("Das ist übersichtlich.", wre(["übersichtlich"]))).toEqual([{ start: 8, end: 21, text: "übersichtlich" }]);
  });
  it("does not match inside a word (ASCII \\b would fail here)", () => {
    expect(all("unübersichtlicher Grünschnitt", wre(["übersichtlich", "schnitt"]))).toEqual([]);
    expect(all("Müllabfuhr", wre(["abfuhr"]))).toEqual([]);
  });
  it("is case-insensitive and prefers longer entries", () => {
    expect(all("I WANT TO go", wre(["i want", "i want to"]))[0].text).toBe("I WANT TO");
  });
  it("does not match next to digits", () => {
    expect(all("tab1 tab", wre(["tab"]))).toEqual([{ start: 5, end: 8, text: "tab" }]);
  });
});

describe("trimSpan / uniq", () => {
  it("trims whitespace and punctuation at both ends", () => {
    expect(trimSpan(" , damit es geht. ", 0, 18)).toEqual({ start: 3, end: 16, text: "damit es geht" });
    expect(trimSpan(" .,; ", 0, 5)).toBeNull();
  });
  it("removes case-insensitive duplicates", () => {
    expect(uniq(["PDF", "pdf", "Excel"])).toEqual(["PDF", "Excel"]);
  });
});
