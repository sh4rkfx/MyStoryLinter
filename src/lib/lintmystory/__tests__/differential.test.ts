/* The TypeScript engine must produce exactly the prototype's result – findings, texts, spans, SPIDR,
   implicit criteria and improved version – for the presets and a corpus of edge cases. */
import { analyze } from "..";
import { oracleAnalyze, PRESETS } from "./oracle";
import { CORPUS } from "./corpus";

/* Phase 2: SPIDR, implicit criteria and improved version follow in phase 3. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const core = (r: any) => ({ ...r, spidr: [], implicit: [], improved: null });

describe("differential: TypeScript engine equals prototype", () => {
  it.each(Object.keys(PRESETS))("preset %s", (key) => {
    const { story, crit } = PRESETS[key];
    expect(analyze(story, crit)).toEqual(core(oracleAnalyze(story, crit)));
  });

  it.each(CORPUS.map((x, i) => [i, x.story, x.crit] as const))("corpus #%i: %s", (_i, story, crit) => {
    expect(analyze(story, crit)).toEqual(core(oracleAnalyze(story, crit)));
    expect(analyze(story, crit, { force: true })).toEqual(core(oracleAnalyze(story, crit, { force: true })));
  });
});
