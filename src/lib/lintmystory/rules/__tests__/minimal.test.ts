import { ofRule, GOOD_DE, GOOD_EN, GOOD_CRIT_DE } from "../../__tests__/run";

const DE = "Als Sachbearbeiterin möchte ich Rechnungen exportieren, damit ich sie ablegen kann";
const EN = "As a clerk, I want to export invoices, so that I can file them";
const spans = (s: string) => ofRule(s, "", "minimal").map((f) => f.spans[0].text);

describe("D10 – brackets and notes in the story (minimal, #26)", () => {
  it("text in round brackets → finding with the bracket as span (DE, EN)", () => {
    const [f] = ofRule("Als Sachbearbeiterin möchte ich Rechnungen (z. B. als PDF) exportieren, damit ich sie ablegen kann.", "", "minimal");
    expect(f.spans[0].text).toBe("(z. B. als PDF)");
    expect(f.title).toBe("Mehr als Rolle, Wunsch und Nutzen");
    expect(f.principle).toBe("vorlage");
    expect(f.kind).toBe("hinweis");
    expect(f.suggestion).toBe("Verschiebe „(z. B. als PDF)“ in die Beschreibung oder in die Akzeptanzkriterien.");
    const [e] = ofRule("As a clerk, I want to export invoices (e.g. as PDF), so that I can file them.", "", "minimal");
    expect(e.spans[0].text).toBe("(e.g. as PDF)");
    expect(e.title).toBe("More than role, want and benefit");
    expect(e.suggestion).toBe("Move “(e.g. as PDF)” to the description or the acceptance criteria.");
  });

  it("text after „;“ up to the end of the sentence → finding (DE, EN)", () => {
    expect(spans(DE + "; technisch über die bestehende API.")).toEqual(["technisch über die bestehende API"]);
    expect(spans(EN + "; technically via the existing API.")).toEqual(["technically via the existing API"]);
  });

  it("text after a spaced dash up to a closing dash or the sentence end → finding (DE, EN)", () => {
    expect(spans(DE + " – Umsetzung über die API.")).toEqual(["Umsetzung über die API"]);
    expect(spans("Als Sachbearbeiterin möchte ich Rechnungen exportieren, damit ich – auch unterwegs – antworten kann.")).toEqual(["auch unterwegs"]);
    expect(spans(EN + " - implementation via the API.")).toEqual(["implementation via the API"]);
    expect(spans(EN + " — see the design.")).toEqual(["see the design"]);
  });

  it("several additions → one finding each", () => {
    expect(spans("Als Sachbearbeiterin möchte ich Rechnungen (PDF) exportieren, damit ich sie ablegen kann; Details folgen.")).toEqual(["(PDF)", "Details folgen"]);
  });

  it("negative: bracket inside a word, leading [tag], hyphens in words, criteria field, clean story", () => {
    expect(spans("Als Sachbearbeiter(in) möchte ich Rechnungen exportieren, damit ich sie ablegen kann.")).toEqual([]);
    expect(spans("[Analytics] " + GOOD_DE)).toEqual([]);
    expect(spans("Als Sachbearbeiterin möchte ich Rechnungen per E-Mail exportieren, damit ich sie ablegen kann.")).toEqual([]);
    expect(ofRule(GOOD_DE, GOOD_CRIT_DE + " (siehe Liste); danach – fertig", "minimal")).toEqual([]);
    expect(spans(GOOD_DE)).toEqual([]);
    expect(spans(GOOD_EN)).toEqual([]);
  });
});
