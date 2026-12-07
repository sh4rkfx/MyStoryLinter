import { detectLang } from "../lang";

describe("detectLang", () => {
  it("detects German", () => {
    expect(detectLang("Als Kundin möchte ich bezahlen, damit die Ware kommt.")).toBe("de");
  });
  it("detects English", () => {
    expect(detectLang("As a customer I want to pay so that the goods arrive.")).toBe("en");
  });
  it("falls back to German on a tie or without function words", () => {
    expect(detectLang("")).toBe("de");
    expect(detectLang("PDF Excel")).toBe("de");
  });
});
