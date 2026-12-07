import { splitBlock } from "../parse";

describe("splitBlock – pasted blocks", () => {
  it("splits at „Akzeptanzkriterien“ and removes list markers", () => {
    expect(splitBlock("Als Kundin möchte ich bezahlen, damit ich bestelle.\n\nAkzeptanzkriterien:\n- erstes\n* zweites\n• drittes\n1. viertes\n[ ] fünftes\n[x] sechstes"))
      .toEqual({ story: "Als Kundin möchte ich bezahlen, damit ich bestelle.", crit: "erstes\nzweites\ndrittes\nviertes\nfünftes\nsechstes", n: 6 });
  });
  it("Jira headings h3. and „User Story:“ are removed", () => {
    expect(splitBlock("h3. User Story\nAls Kunde möchte ich zahlen, damit ich bestelle.\nh3. Akzeptanzkriterien\n# erstes\n# zweites"))
      .toEqual({ story: "Als Kunde möchte ich zahlen, damit ich bestelle.", crit: "erstes\nzweites", n: 2 });
  });
  it("Markdown ## and **…** headings, English", () => {
    expect(splitBlock("**User Story:** As a buyer, I want to pay, so that I can order.\n\n## Acceptance criteria\n- one\n- two"))
      .toEqual({ story: "As a buyer, I want to pay, so that I can order.", crit: "one\ntwo", n: 2 });
    expect(splitBlock("As a buyer, I want to pay.\n**AC**\n1) one"))?.toMatchObject({ crit: "one", n: 1 });
  });
  it("criteria on the heading line count", () => {
    expect(splitBlock("Als A möchte ich B.\nAC: Gegeben x, wenn y, dann z")).toEqual({ story: "Als A möchte ich B.", crit: "Gegeben x, wenn y, dann z", n: 1 });
  });
  it("handles Windows line breaks", () => {
    expect(splitBlock("Als A möchte ich B.\r\nAkzeptanzkriterien\r\n- C")).toEqual({ story: "Als A möchte ich B.", crit: "C", n: 1 });
  });
  it("no heading or empty list → null", () => {
    expect(splitBlock("Als Kundin möchte ich bezahlen, damit ich bestelle.")).toBeNull();
    expect(splitBlock("Story\nAkzeptanzkriterien:\n- \n")).toBeNull();
  });
});
