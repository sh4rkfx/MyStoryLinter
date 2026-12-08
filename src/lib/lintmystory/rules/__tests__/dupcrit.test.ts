import { ofRule, GOOD_DE, GOOD_EN, GOOD_CRIT_DE, GOOD_CRIT_EN } from "../../__tests__/run";

describe("D13 – duplicated acceptance criterion (#29)", () => {
  it("repeated criterion → finding on the repetition (DE, EN)", () => {
    const crit = "Die Datei enthält 3 Zeilen.\nDer Export dauert höchstens 2 Sekunden.\n- die datei enthält  3 Zeilen";
    const [f] = ofRule(GOOD_DE, crit, "dupcrit");
    expect(f.field).toBe("criteria");
    expect(f.spans[0].text).toBe("die datei enthält  3 Zeilen");
    expect(f.spans[0].start).toBe(crit.lastIndexOf("die datei"));
    expect(f.title).toBe("Kriterium doppelt");
    expect(f.principle).toBe("T");
    expect(f.kind).toBe("hinweis");
    expect(f.suggestion).toBe("Streiche die Wiederholung von „die datei enthält  3 Zeilen“.");
    const [e] = ofRule(GOOD_EN, "The file has 3 rows.\nThe file has 3 rows", "dupcrit");
    expect(e.title).toBe("Criterion duplicated");
    expect(e.suggestion).toBe("Delete the repetition of “The file has 3 rows”.");
  });

  it("each repetition once, the first occurrence unmarked", () => {
    const f = ofRule(GOOD_DE, "A hat 3 Zeilen\nB hat 4 Zeilen\nA hat 3 Zeilen\nA hat 3 Zeilen.", "dupcrit");
    expect(f.map((x) => x.spans[0].start)).toEqual([30, 45]);
  });

  it("negative: similar but different criteria, no repetition", () => {
    expect(ofRule(GOOD_DE, "Die Datei enthält 3 Zeilen.\nDie Datei enthält 4 Zeilen.", "dupcrit")).toEqual([]);
    expect(ofRule(GOOD_DE, GOOD_CRIT_DE, "dupcrit")).toEqual([]);
    expect(ofRule(GOOD_EN, GOOD_CRIT_EN, "dupcrit")).toEqual([]);
  });
});
