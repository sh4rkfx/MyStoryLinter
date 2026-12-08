import { W } from "../wordlists";
import { oracle } from "./oracle";

describe("word lists", () => {
  it("are identical to the prototype's word lists (W)", () => {
    for (const [k, v] of Object.entries(W)) {
      if (v instanceof RegExp) expect(v.source).toBe((oracle.W[k] as RegExp).source);
      else expect(v).toEqual(oracle.W[k]);
    }
    expect(Object.keys(W).sort()).toEqual(Object.keys(oracle.W).sort());
  });

  it("have the expected sizes (prototype: 45 generic roles, 50 want formulas + 12 from D5, 57 buzzwords)", () => {
    expect(W.generic).toHaveLength(45);
    expect(W.want).toHaveLength(62);
    expect(W.buzz).toHaveLength(57);
  });

  it("cover both languages, e.g. generic roles and buzzwords", () => {
    expect(W.generic).toEqual(expect.arrayContaining(["user", "nutzer:in", "kunde", "customer"]));
    expect(W.buzz).toEqual(expect.arrayContaining(["nahtlos", "seamless", "leverage"]));
  });
});
