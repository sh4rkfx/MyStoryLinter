/* The TypeScript engine must produce exactly the prototype's result – findings, texts, spans, SPIDR,
   implicit criteria and improved version – for the presets and a corpus of edge cases. */
import { analyze } from "..";
import { oracleAnalyze, PRESETS } from "./oracle";
import { CORPUS } from "./corpus";

describe("differential: TypeScript engine equals prototype", () => {
  it.each(Object.keys(PRESETS))("preset %s", (key) => {
    const { story, crit } = PRESETS[key];
    expect(analyze(story, crit)).toEqual(oracleAnalyze(story, crit));
  });

  it.each(CORPUS.map((x, i) => [i, x.story, x.crit] as const))("corpus #%i: %s", (_i, story, crit) => {
    expect(analyze(story, crit)).toEqual(oracleAnalyze(story, crit));
    expect(analyze(story, crit, { force: true })).toEqual(oracleAnalyze(story, crit, { force: true }));
  });
});
