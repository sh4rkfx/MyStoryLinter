// #12 – planning of tags and releases
import { test } from "node:test";
import assert from "node:assert/strict";
import { changelogSection, planReleases } from "../release.mjs";

const history = [
  { commit: "a1", version: "0.1.0" },
  { commit: "a2", version: "0.1.0" },
  { commit: "b1", version: "0.6.0" },
  { commit: "c1", version: "0.6.1" },
  { commit: "c2", version: "0.6.1" },
  { commit: "d1", version: "0.6.2" },
];

test("#12 tags every untagged version on the first commit that carries it", () => {
  assert.deepEqual(planReleases(history, []), [
    { tag: "v0.1.0", version: "0.1.0", commit: "a1", latest: false },
    { tag: "v0.6.0", version: "0.6.0", commit: "b1", latest: false },
    { tag: "v0.6.1", version: "0.6.1", commit: "c1", latest: false },
    { tag: "v0.6.2", version: "0.6.2", commit: "d1", latest: true },
  ]);
});

test("#12 missing earlier tags are added, existing ones are left alone", () => {
  assert.deepEqual(
    planReleases(history, ["v0.1.0", "v0.6.0", "v0.6.2"]).map((r) => [r.tag, r.commit, r.latest]),
    [["v0.6.1", "c1", false]],
  );
});

test("#12 nothing to do when every version is tagged", () => {
  assert.deepEqual(planReleases(history, ["v0.1.0", "v0.6.0", "v0.6.1", "v0.6.2"]), []);
});

test("#12 only plain semver counts; latest is the highest version, not the newest commit", () => {
  const h = [
    { commit: "x1", version: "1.0.0-beta" },
    { commit: "x2", version: null },
    { commit: "x3", version: "0.10.0" },
    { commit: "x4", version: "0.9.0" },
  ];
  assert.deepEqual(planReleases(h, []), [
    { tag: "v0.9.0", version: "0.9.0", commit: "x4", latest: false },
    { tag: "v0.10.0", version: "0.10.0", commit: "x3", latest: true },
  ]);
});

test("#12 release notes are the CHANGELOG section of the version", () => {
  const cl = "# Changelog\n\n## [0.6.1] – 2026-12-07\n\n### Added\n- CI\n\n## [0.6.0] – 2026-12-07\n\n- Teaser\n";
  assert.equal(changelogSection(cl, "0.6.1"), "### Added\n- CI");
  assert.equal(changelogSection(cl, "0.6.0"), "- Teaser");
  assert.equal(changelogSection(cl, "0.5.0"), "No CHANGELOG entry for 0.5.0.");
});
